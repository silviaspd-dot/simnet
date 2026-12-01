-- ============================================================
-- Ruang basis data Simulator Jaringan TJKT (asesmen ala CBT)
-- Jalankan sekali di Supabase: SQL Editor > New query > Run.
-- Semua akses lewat fungsi RPC; tabel tertutup untuk akses langsung.
-- ============================================================

create or replace function _now_ms() returns bigint
language sql stable as $$ select (extract(epoch from clock_timestamp())*1000)::bigint $$;

-- Kunci guru dibuat acak otomatis. Guru masuk dengan PIN (admin: 6978 bawaan), bukan dengan kunci ini.
create table if not exists pengaturan(
  id int primary key default 1 check (id = 1),
  guru_key text not null
);
insert into pengaturan(guru_key) values ('GANTI-KUNCI-GURU-INI-DENGAN-ACAK') on conflict (id) do nothing;
-- Kunci bawaan diganti otomatis dengan kunci acak (kunci ini tidak perlu diketahui siapa pun; guru masuk dengan PIN).
update pengaturan set guru_key = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')
  where guru_key = 'GANTI-KUNCI-GURU-INI-DENGAN-ACAK';
-- PIN admin: kosong = PIN bawaan 6978. Penghitung gagal untuk kunci sementara.
alter table pengaturan add column if not exists admin_pin_hash text;
alter table pengaturan add column if not exists gagal int not null default 0;
alter table pengaturan add column if not exists kunci_sampai bigint not null default 0;

-- Akun guru lain: dibuat admin, PIN acak, hanya hash PIN yang disimpan.
create table if not exists guru_akun(
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  pin_hash text not null unique,
  kunci text not null,
  aktif boolean not null default true,
  dibuat bigint not null default _now_ms(),
  terakhir bigint not null default 0
);
alter table guru_akun enable row level security;

create table if not exists sesi(
  id uuid primary key default gen_random_uuid(),
  token text not null unique check (token ~ '^[A-Z0-9]{4,10}$'),
  judul text not null default '',
  status text not null default 'buka' check (status in ('buka','tutup')),
  policy jsonb not null default '{}'::jsonb,
  dibuat bigint not null default _now_ms()
);

create table if not exists peserta(
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid not null references sesi(id) on delete cascade,
  nama text not null,
  kelas text not null,
  absen int not null,
  nis text not null default '',
  secret text not null,
  masuk bigint not null,
  terakhir bigint not null,
  status text not null default 'masuk' check (status in ('masuk','mengerjakan','selesai')),
  terkunci boolean not null default false,
  tambah_menit int not null default 0,
  paksa_akhir boolean not null default false,
  pesan jsonb not null default '[]'::jsonb,
  viol_dasar int not null default 0,
  state jsonb not null default '{}'::jsonb,
  snap text,
  hasil jsonb,
  unique (sesi_id, kelas, absen)
);

alter table pengaturan enable row level security;
alter table sesi enable row level security;
alter table peserta add column if not exists nilai_guru jsonb;
create table if not exists login_gagal(
  dev text primary key,
  gagal int not null default 0,
  sampai bigint not null default 0,
  terakhir bigint not null default 0
);
alter table login_gagal enable row level security;
alter table peserta enable row level security;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on pengaturan, sesi, peserta, guru_akun, login_gagal from anon, authenticated;
  end if;
end $$;

-- ---------- pembantu ----------
create or replace function _pinhash(p text) returns text
language sql immutable as $$ select encode(sha256(convert_to(coalesce(p,'') || '|simnet-guru-2026', 'utf8')), 'hex') $$;

-- Kunci sah: kunci admin (pengaturan) atau kunci akun guru yang aktif.
create or replace function _guru(p_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_key is null or p_key = '' then raise exception 'kunci_salah'; end if;
  if p_key = (select guru_key from pengaturan where id = 1) then return; end if;
  if exists (select 1 from guru_akun where kunci = p_key and aktif) then return; end if;
  raise exception 'kunci_salah';
end $$;

create or replace function _admin(p_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_key is null or p_key is distinct from (select guru_key from pengaturan where id = 1) then
    raise exception 'bukan_admin';
  end if;
end $$;

create or replace function _acak(n int) returns text
language sql volatile as $$
  select lpad((('x' || substr(replace(gen_random_uuid()::text,'-',''), 1, 12))::bit(48)::bigint % (10 ^ n)::bigint)::text, n, '0')
$$;

create or replace function _int(p text, d int) returns int
language sql immutable as $$ select case when p ~ '^-?[0-9]{1,6}$' then p::int else d end $$;

-- ---------- umum ----------
create or replace function db_ping() returns jsonb
language sql security definer set search_path = public as $$
  select jsonb_build_object('ok', true, 'server_ms', _now_ms())
$$;

-- ---------- guru ----------
create or replace function guru_cek(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _guru(p_key);
  return jsonb_build_object('ok', true, 'server_ms', _now_ms());
end $$;

create or replace function guru_sesi_buat(p_key text, p_token text, p_judul text, p_policy jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t text := upper(trim(coalesce(p_token, ''))); s sesi;
begin
  perform _guru(p_key);
  if t !~ '^[A-Z0-9]{4,10}$' then raise exception 'token_tidak_valid'; end if;
  if exists (select 1 from sesi where token = t) then raise exception 'token_dipakai'; end if;
  insert into sesi(token, judul, policy)
  values (t, left(coalesce(p_judul, ''), 80), case when jsonb_typeof(p_policy) = 'object' then p_policy else '{}'::jsonb end)
  returning * into s;
  return jsonb_build_object('id', s.id, 'token', s.token, 'judul', s.judul, 'status', s.status, 'policy', s.policy, 'dibuat', s.dibuat, 'jumlah', 0);
end $$;

create or replace function guru_sesi_daftar(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _guru(p_key);
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'token', s.token, 'judul', s.judul, 'status', s.status,
           'policy', s.policy, 'dibuat', s.dibuat, 'jumlah', (select count(*) from peserta p where p.sesi_id = s.id)) order by s.dibuat desc)
           from sesi s), '[]'::jsonb);
end $$;

create or replace function guru_sesi_ubah(p_key text, p_sesi uuid, p_status text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform _guru(p_key);
  if p_status not in ('buka', 'tutup') then raise exception 'status_tidak_valid'; end if;
  update sesi set status = p_status where id = p_sesi;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'sesi_tidak_ada'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function guru_sesi_atur(p_key text, p_sesi uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int; pol jsonb; m int; t text; a text;
begin
  perform _guru(p_key);
  select policy into pol from sesi where id = p_sesi;
  if not found then raise exception 'sesi_tidak_ada'; end if;
  if jsonb_typeof(p_data) is distinct from 'object' then raise exception 'data_tidak_valid'; end if;
  if p_data ? 'durasi' then
    m := _int(p_data->>'durasi', 0);
    if m < 10 or m > 300 then raise exception 'durasi_tidak_valid'; end if;
    pol := pol || jsonb_build_object('durasi', m);
  end if;
  if p_data ? 'tanggal' then
    t := coalesce(p_data->>'tanggal', '');
    if t <> '' and t !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'tanggal_tidak_valid'; end if;
    pol := pol || jsonb_build_object('tanggal', t);
  end if;
  if p_data ? 'aturan' then
    a := left(coalesce(p_data->>'aturan', ''), 1500);
    pol := pol || jsonb_build_object('aturan', a);
  end if;
  update sesi set policy = pol where id = p_sesi;
  return jsonb_build_object('ok', true, 'policy', pol);
end $$;

create or replace function guru_sesi_hapus(p_key text, p_sesi uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform _guru(p_key);
  delete from sesi where id = p_sesi;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'sesi_tidak_ada'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function guru_pantau(p_key text, p_sesi uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s sesi;
begin
  perform _guru(p_key);
  select * into s from sesi where id = p_sesi;
  if not found then raise exception 'sesi_tidak_ada'; end if;
  return jsonb_build_object(
    'server_ms', _now_ms(),
    'sesi', jsonb_build_object('id', s.id, 'token', s.token, 'judul', s.judul, 'status', s.status, 'policy', s.policy, 'dibuat', s.dibuat),
    'peserta', coalesce((select jsonb_agg(jsonb_build_object(
        'id', p.id, 'nama', p.nama, 'kelas', p.kelas, 'absen', p.absen, 'nis', p.nis, 'status', p.status,
        'terkunci', p.terkunci, 'tambah_menit', p.tambah_menit, 'masuk', p.masuk, 'terakhir', p.terakhir,
        'viol', _int(p.state->>'viol', 0), 'ada_hasil', p.hasil is not null, 'nilai_guru', p.nilai_guru,
        'state', (p.state - 'log' - 'tests')) order by p.kelas, p.absen)
      from peserta p where p.sesi_id = p_sesi), '[]'::jsonb));
end $$;

create or replace function guru_aksi(p_key text, p_sesi uuid, p_pid uuid, p_tipe text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int := 0; m int; now_ms bigint := _now_ms();
begin
  perform _guru(p_key);
  if not exists (select 1 from sesi where id = p_sesi) then raise exception 'sesi_tidak_ada'; end if;
  if p_tipe = 'kunci' then
    update peserta set terkunci = true where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'buka' then
    update peserta set terkunci = false, viol_dasar = _int(state->>'viol', 0) where sesi_id = p_sesi and (p_pid is null or id = p_pid);
  elsif p_tipe = 'tambah' then
    m := least(120, greatest(1, _int(p_data->>'menit', 10)));
    update peserta set tambah_menit = tambah_menit + m where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'pesan' then
    if length(trim(coalesce(p_data->>'teks', ''))) = 0 then raise exception 'pesan_kosong'; end if;
    update peserta set pesan = pesan || jsonb_build_array(jsonb_build_object('id', jsonb_array_length(pesan) + 1, 't', now_ms, 'teks', left(p_data->>'teks', 300)))
      where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'akhiri' then
    update peserta set paksa_akhir = true where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'reset' then
    if p_pid is null then raise exception 'pid_wajib'; end if;
    delete from peserta where sesi_id = p_sesi and id = p_pid;
  else
    raise exception 'aksi_tidak_dikenal';
  end if;
  get diagnostics n = row_count;
  return jsonb_build_object('n', n);
end $$;

create or replace function guru_detail(p_key text, p_pid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta;
begin
  perform _guru(p_key);
  select * into p from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  return jsonb_build_object('server_ms', _now_ms(),
    'peserta', jsonb_build_object('id', p.id, 'nama', p.nama, 'kelas', p.kelas, 'absen', p.absen, 'nis', p.nis, 'status', p.status,
       'terkunci', p.terkunci, 'tambah_menit', p.tambah_menit, 'masuk', p.masuk, 'terakhir', p.terakhir, 'state', p.state, 'nilai_guru', p.nilai_guru),
    'snap', p.snap, 'hasil', p.hasil);
end $$;

create or replace function guru_nilai(p_key text, p_pid uuid, p_nilai jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta; k text; mx numeric; v numeric; tot numeric := 0; o jsonb := '{}'::jsonb;
begin
  perform _guru(p_key);
  select * into p from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  if p.hasil is null then raise exception 'belum_ada_hasil'; end if;
  if p_nilai is null or jsonb_typeof(p_nilai) <> 'object' then raise exception 'nilai_tidak_valid'; end if;
  foreach k in array array['rancangan','analisis','dokumentasi','sikap'] loop
    mx := case k when 'rancangan' then 10 when 'analisis' then 8 when 'dokumentasi' then 7 else 5 end;
    if jsonb_typeof(p_nilai->k) is distinct from 'number' then raise exception 'nilai_tidak_valid'; end if;
    v := round((p_nilai->>k)::numeric, 1);
    if v < 0 or v > mx then raise exception 'nilai_tidak_valid'; end if;
    o := o || jsonb_build_object(k, v); tot := tot + v;
  end loop;
  o := o || jsonb_build_object('total', tot, 'catatan', left(coalesce(p_nilai->>'catatan', ''), 500), 'waktu', _now_ms());
  update peserta set nilai_guru = o where id = p_pid;
  return jsonb_build_object('ok', true, 'total', tot);
end $$;

-- ---------- siswa ----------
create or replace function siswa_gabung(p_token text, p_nama text, p_kelas text, p_absen int, p_nis text, p_rid text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s sesi; p peserta; nm text := trim(coalesce(p_nama, '')); kl text := upper(trim(coalesce(p_kelas, ''))); ns text := trim(coalesce(p_nis, ''));
        sec text; now_ms bigint := _now_ms(); ok boolean;
begin
  if length(nm) < 3 or length(nm) > 60 then raise exception 'nama_tidak_valid'; end if;
  if length(kl) < 1 or length(kl) > 20 then raise exception 'kelas_tidak_valid'; end if;
  if p_absen is null or p_absen < 1 or p_absen > 99 then raise exception 'absen_tidak_valid'; end if;
  select * into s from sesi where token = upper(trim(coalesce(p_token, '')));
  if not found then raise exception 'token_salah'; end if;
  if coalesce(s.policy->>'kelas', '') <> '' then
    select coalesce(bool_or(upper(trim(x)) = kl), false) into ok from unnest(string_to_array(s.policy->>'kelas', ',')) x;
    if not ok then raise exception 'kelas_tidak_diizinkan'; end if;
  end if;
  if s.policy->>'reqNIS' = 'true' and length(ns) < 4 then raise exception 'nis_wajib'; end if;
  select * into p from peserta where sesi_id = s.id and kelas = kl and absen = p_absen;
  if found then
    if p_rid is not null and p_rid = p.secret then
      update peserta set terakhir = now_ms where id = p.id;
      return jsonb_build_object('pid', p.id, 'secret', p.secret, 'policy', s.policy, 'judul', s.judul, 'sesi_id', s.id,
        'masuk', p.masuk, 'server_ms', now_ms, 'lanjut', true);
    end if;
    raise exception 'sudah_masuk';
  end if;
  if s.status = 'tutup' then raise exception 'sesi_tutup'; end if;
  sec := case when p_rid ~ '^[0-9a-f]{32,128}$' then p_rid
              else replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '') end;
  begin
    insert into peserta(sesi_id, nama, kelas, absen, nis, secret, masuk, terakhir)
    values (s.id, nm, kl, p_absen, ns, sec, now_ms, now_ms) returning * into p;
  exception when unique_violation then
    raise exception 'sudah_masuk';
  end;
  return jsonb_build_object('pid', p.id, 'secret', sec, 'policy', s.policy, 'judul', s.judul, 'sesi_id', s.id,
    'masuk', now_ms, 'server_ms', now_ms, 'lanjut', false);
end $$;

create or replace function siswa_ping(p_pid uuid, p_secret text, p_state jsonb, p_snap text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta; s sesi; st jsonb; v int; mx int; lock boolean; stt text; now_ms bigint := _now_ms();
begin
  select * into p from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  if p.secret is distinct from p_secret then raise exception 'rahasia_salah'; end if;
  select * into s from sesi where id = p.sesi_id;
  st := case when jsonb_typeof(p_state) = 'object' and length(p_state::text) < 20000 then p_state else p.state end;
  v := _int(st->>'viol', 0);
  mx := _int(s.policy->>'maxViol', 0);
  lock := p.terkunci or (mx > 0 and v - p.viol_dasar >= mx and p.hasil is null);
  stt := case when p.hasil is not null then 'selesai' when st->>'phase' = 'run' then 'mengerjakan' else 'masuk' end;
  update peserta set state = st, terakhir = now_ms, terkunci = lock, status = stt,
    snap = case when p_snap is not null and length(p_snap) < 400000 then p_snap else snap end
  where id = p.id;
  return jsonb_build_object('server_ms', now_ms, 'terkunci', lock, 'tambah_menit', p.tambah_menit, 'paksa_akhir', p.paksa_akhir,
    'pesan', p.pesan, 'sesi_status', s.status, 'terkirim', p.hasil is not null, 'masuk', p.masuk,
    'durasi', case when s.policy->>'durasi' ~ '^\d+$' then (s.policy->>'durasi')::int else null end, 'tanggal', s.policy->>'tanggal', 'aturan', s.policy->>'aturan');
end $$;

create or replace function siswa_kirim(p_pid uuid, p_secret text, p_hasil jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta; now_ms bigint := _now_ms();
begin
  select * into p from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  if p.secret is distinct from p_secret then raise exception 'rahasia_salah'; end if;
  if jsonb_typeof(p_hasil) is distinct from 'object' or p_hasil->>'format' is distinct from 'tjkt-asesmen-v1' then raise exception 'hasil_tidak_valid'; end if;
  if length(p_hasil::text) > 800000 then raise exception 'terlalu_besar'; end if;
  update peserta set hasil = p_hasil, status = 'selesai', terakhir = now_ms where id = p.id;
  return jsonb_build_object('ok', true, 'server_ms', now_ms);
end $$;

-- ---------- login guru dan kelola akun guru ----------
drop function if exists guru_login(text);
create or replace function guru_login(p_pin text, p_dev text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cfg pengaturan; h text := _pinhash(trim(coalesce(p_pin, ''))); a guru_akun; n bigint := _now_ms();
        dv text := left(coalesce(nullif(trim(p_dev), ''), '-'), 64); lg login_gagal;
begin
  select * into cfg from pengaturan where id = 1 for update;
  -- batas global (menahan serangan dari banyak perangkat) dan batas per perangkat
  if cfg.kunci_sampai > n then raise exception 'terlalu_banyak'; end if;
  select * into lg from login_gagal where dev = dv;
  if found and lg.sampai > n then raise exception 'terlalu_banyak'; end if;
  if h = coalesce(cfg.admin_pin_hash, _pinhash('6978')) then
    update pengaturan set gagal = 0 where id = 1;
    delete from login_gagal where dev = dv;
    return jsonb_build_object('ok', true, 'peran', 'admin', 'nama', 'Admin', 'key', cfg.guru_key, 'server_ms', n,
                              'pin_default', cfg.admin_pin_hash is null);
  end if;
  select * into a from guru_akun where pin_hash = h and aktif;
  if found then
    update pengaturan set gagal = 0 where id = 1;
    delete from login_gagal where dev = dv;
    update guru_akun set terakhir = n where id = a.id;
    return jsonb_build_object('ok', true, 'peran', 'guru', 'nama', a.nama, 'key', a.kunci, 'server_ms', n);
  end if;
  delete from login_gagal where terakhir < n - 86400000;
  insert into login_gagal(dev, gagal, sampai, terakhir) values (dv, 1, 0, n)
    on conflict (dev) do update set gagal = login_gagal.gagal + 1, terakhir = n;
  update login_gagal set gagal = 0, sampai = n + 60000 where dev = dv and gagal >= 5;
  if cfg.gagal + 1 >= 30 then
    update pengaturan set gagal = 0, kunci_sampai = n + 30000 where id = 1;
  else
    update pengaturan set gagal = gagal + 1 where id = 1;
  end if;
  -- dikembalikan sebagai nilai (bukan raise) agar penambahan hitungan gagal tidak ikut dibatalkan
  return jsonb_build_object('ok', false, 'galat', 'pin_salah');
end $$;

create or replace function admin_guru_daftar(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nama', nama, 'aktif', aktif, 'dibuat', dibuat, 'terakhir', terakhir) order by dibuat) from guru_akun), '[]'::jsonb);
end $$;

create or replace function _pin_baru() returns text
language plpgsql volatile set search_path = public as $$
declare p text;
begin
  loop
    p := lpad(_acak(8), 8, '0');
    if p !~ '^[1-9]' then continue; end if;
    if _pinhash(p) = coalesce((select admin_pin_hash from pengaturan where id = 1), _pinhash('6978')) then continue; end if;
    if exists (select 1 from guru_akun where pin_hash = _pinhash(p)) then continue; end if;
    return p;
  end loop;
end $$;

create or replace function admin_guru_buat(p_key text, p_nama text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare nm text := trim(coalesce(p_nama, '')); p text; a guru_akun;
begin
  perform _admin(p_key);
  if length(nm) < 3 or length(nm) > 60 then raise exception 'nama_tidak_valid'; end if;
  p := _pin_baru();
  insert into guru_akun(nama, pin_hash, kunci) values (nm, _pinhash(p), replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')) returning * into a;
  return jsonb_build_object('id', a.id, 'nama', a.nama, 'pin', p);
end $$;

create or replace function admin_guru_reset(p_key text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p text; a guru_akun;
begin
  perform _admin(p_key);
  p := _pin_baru();
  update guru_akun set pin_hash = _pinhash(p), kunci = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')
    where id = p_id returning * into a;
  if not found then raise exception 'guru_tidak_ada'; end if;
  return jsonb_build_object('id', a.id, 'nama', a.nama, 'pin', p);
end $$;

create or replace function admin_guru_ubah(p_key text, p_id uuid, p_aktif boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  update guru_akun set aktif = coalesce(p_aktif, aktif) where id = p_id;
  if not found then raise exception 'guru_tidak_ada'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_guru_hapus(p_key text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  delete from guru_akun where id = p_id;
  if not found then raise exception 'guru_tidak_ada'; end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_pin_ganti(p_key text, p_lama text, p_baru text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare nb text := trim(coalesce(p_baru, ''));
begin
  perform _admin(p_key);
  if _pinhash(trim(coalesce(p_lama, ''))) is distinct from coalesce((select admin_pin_hash from pengaturan where id = 1), _pinhash('6978')) then
    raise exception 'pin_salah';
  end if;
  if nb !~ '^[0-9]{8,12}$' then raise exception 'pin_tidak_valid'; end if;
  if exists (select 1 from guru_akun where pin_hash = _pinhash(nb)) then raise exception 'pin_dipakai'; end if;
  update pengaturan set admin_pin_hash = _pinhash(nb) where id = 1;
  return jsonb_build_object('ok', true);
end $$;

-- ---------- hak akses fungsi ----------
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function _guru(text), _admin(text), _pinhash(text), _acak(int), _pin_baru(), _int(text, int), _now_ms() from public, anon, authenticated;
    grant execute on function db_ping(), guru_cek(text), guru_login(text, text), guru_nilai(text, uuid, jsonb), admin_guru_daftar(text), admin_guru_buat(text, text), admin_guru_reset(text, uuid),
      admin_guru_ubah(text, uuid, boolean), admin_guru_hapus(text, uuid), admin_pin_ganti(text, text, text), guru_sesi_buat(text, text, text, jsonb), guru_sesi_daftar(text),
      guru_sesi_ubah(text, uuid, text), guru_sesi_atur(text, uuid, jsonb), guru_sesi_hapus(text, uuid), guru_pantau(text, uuid), guru_aksi(text, uuid, uuid, text, jsonb),
      guru_detail(text, uuid), siswa_gabung(text, text, text, int, text, text), siswa_ping(uuid, text, jsonb, text),
      siswa_kirim(uuid, text, jsonb) to anon, authenticated;
  end if;
end $$;
-- ============================================================
-- Patch keamanan SIMNET (jalankan SETELAH supabase_setup.sql, aman diulang)
-- Supabase: SQL Editor > New query > tempel semua > Run
-- ============================================================

-- Pembersih state kiriman perangkat siswa: hanya kunci yang dikenal, tipe dipaksa,
-- panjang dibatasi, dan jumlah pelanggaran tidak boleh turun.
create or replace function _bersih_state(st jsonb, lama jsonb) returns jsonb
language plpgsql immutable set search_path = public as $$
declare
  v int; v0 int := greatest(0, _int(lama->>'viol', 0));
  ph text; lg jsonb := '[]'::jsonb; ts jsonb := '[]'::jsonb; e jsonb; n int := 0; sk numeric;
begin
  if jsonb_typeof(st) is distinct from 'object' then return coalesce(lama, '{}'::jsonb); end if;
  v := greatest(v0, least(1000, greatest(0, _int(st->>'viol', 0))));   -- tidak boleh turun
  ph := case when (st->>'phase') ~ '^[a-z]{1,10}$' then st->>'phase' else 'idle' end;
  sk := case when (st->>'skor') ~ '^[0-9]{1,3}(\.[0-9]{1,2})?$' then (st->>'skor')::numeric else 0 end;
  sk := least(70, greatest(0, sk));
  if jsonb_typeof(st->'log') = 'array' then
    for e in select * from jsonb_array_elements(st->'log') loop
      exit when n >= 15; n := n + 1;
      if jsonb_typeof(e) = 'object' then
        lg := lg || jsonb_build_array(jsonb_build_object('t', left(coalesce(e->>'t',''), 12),
              'ket', left(coalesce(e->>'ket',''), 120), 'n', least(1000, greatest(0, _int(e->>'n', 0)))));
      end if;
    end loop;
  end if;
  n := 0;
  if jsonb_typeof(st->'tests') = 'array' then
    for e in select * from jsonb_array_elements(st->'tests') loop
      exit when n >= 8; n := n + 1;
      if jsonb_typeof(e) = 'object' then
        ts := ts || jsonb_build_array(jsonb_build_object('t', left(coalesce(e->>'t',''), 12),
              'dari', left(coalesce(e->>'dari',''), 40), 'ke', left(coalesce(e->>'ke',''), 40),
              'ok', coalesce(e->>'ok','') = 'true'));
      end if;
    end loop;
  end if;
  return jsonb_build_object(
    'phase', ph,
    'sisa', least(100000, greatest(-100000, _int(st->>'sisa', 0))),
    'skor', sk,
    'cek', least(50, greatest(0, _int(st->>'cek', 0))),
    'dev', least(500, greatest(0, _int(st->>'dev', 0))),
    'kab', least(1000, greatest(0, _int(st->>'kab', 0))),
    'uji', least(1000, greatest(0, _int(st->>'uji', 0))),
    'viol', v,
    'fs', coalesce(st->>'fs','') = 'true',
    'paket', left(coalesce(st->>'paket',''), 8),
    'log', lg, 'tests', ts,
    'ua', left(coalesce(st->>'ua',''), 60));
end $$;

-- siswa_ping memakai pembersih di atas
create or replace function siswa_ping(p_pid uuid, p_secret text, p_state jsonb, p_snap text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta; s sesi; st jsonb; v int; mx int; lock boolean; stt text; now_ms bigint := _now_ms();
begin
  select * into p from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  if p.secret is distinct from p_secret then raise exception 'rahasia_salah'; end if;
  select * into s from sesi where id = p.sesi_id;
  st := case when jsonb_typeof(p_state) = 'object' and length(p_state::text) < 20000
             then _bersih_state(p_state, p.state) else p.state end;
  v := _int(st->>'viol', 0);
  mx := _int(s.policy->>'maxViol', 0);
  lock := p.terkunci or (mx > 0 and v - p.viol_dasar >= mx and p.hasil is null);
  stt := case when p.hasil is not null then 'selesai' when st->>'phase' = 'run' then 'mengerjakan' else 'masuk' end;
  update peserta set state = st, terakhir = now_ms, terkunci = lock, status = stt,
    snap = case when p_snap is not null and length(p_snap) < 400000 then p_snap else snap end
  where id = p.id;
  return jsonb_build_object('server_ms', now_ms, 'terkunci', lock, 'tambah_menit', p.tambah_menit, 'paksa_akhir', p.paksa_akhir,
    'pesan', p.pesan, 'sesi_status', s.status, 'terkirim', p.hasil is not null, 'masuk', p.masuk,
    'durasi', case when s.policy->>'durasi' ~ '^\d+$' then (s.policy->>'durasi')::int else null end, 'tanggal', s.policy->>'tanggal', 'aturan', s.policy->>'aturan');
end $$;

-- siswa_kirim: hasil hanya bisa dikirim sekali (kirim ulang = sukses tanpa menimpa),
-- dan skor otomatis dibatasi 0-70.
create or replace function siswa_kirim(p_pid uuid, p_secret text, p_hasil jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare p peserta; now_ms bigint := _now_ms(); h jsonb := p_hasil; sk numeric;
begin
  select * into p from peserta where id = p_pid for update;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  if p.secret is distinct from p_secret then raise exception 'rahasia_salah'; end if;
  if p.hasil is not null then return jsonb_build_object('ok', true, 'server_ms', now_ms, 'ulang', true); end if;
  if jsonb_typeof(h) is distinct from 'object' or h->>'format' is distinct from 'tjkt-asesmen-v1' then raise exception 'hasil_tidak_valid'; end if;
  if length(h::text) > 800000 then raise exception 'terlalu_besar'; end if;
  if jsonb_typeof(h->'skor') = 'object' and (h->'skor'->>'otomatis') ~ '^[0-9]{1,3}(\.[0-9]{1,2})?$' then
    sk := least(70, (h->'skor'->>'otomatis')::numeric);
    h := jsonb_set(h, '{skor,otomatis}', to_jsonb(sk));
  end if;
  update peserta set hasil = h, status = 'selesai', terakhir = now_ms where id = p.id;
  return jsonb_build_object('ok', true, 'server_ms', now_ms);
end $$;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function _bersih_state(jsonb, jsonb) from public, anon, authenticated;
  end if;
end $$;

-- ============================================================
-- RESET LOGIN: data kerja, sisa waktu, dan hitungan pelanggaran TIDAK dihapus.
-- Reset hanya melepas ikatan perangkat; siswa masuk ulang dan melanjutkan.
-- ============================================================
alter table peserta add column if not exists reset_login boolean not null default false;

create or replace function guru_aksi(p_key text, p_sesi uuid, p_pid uuid, p_tipe text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int := 0; m int; now_ms bigint := _now_ms();
begin
  perform _guru(p_key);
  if not exists (select 1 from sesi where id = p_sesi) then raise exception 'sesi_tidak_ada'; end if;
  if p_tipe = 'kunci' then
    update peserta set terkunci = true where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'buka' then
    update peserta set terkunci = false, viol_dasar = _int(state->>'viol', 0) where sesi_id = p_sesi and (p_pid is null or id = p_pid);
  elsif p_tipe = 'tambah' then
    m := least(120, greatest(1, _int(p_data->>'menit', 10)));
    update peserta set tambah_menit = tambah_menit + m where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'pesan' then
    if length(trim(coalesce(p_data->>'teks', ''))) = 0 then raise exception 'pesan_kosong'; end if;
    update peserta set pesan = pesan || jsonb_build_array(jsonb_build_object('id', jsonb_array_length(pesan) + 1, 't', now_ms, 'teks', left(p_data->>'teks', 300)))
      where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'akhiri' then
    update peserta set paksa_akhir = true where sesi_id = p_sesi and (p_pid is null or id = p_pid) and hasil is null;
  elsif p_tipe = 'reset' then
    if p_pid is null then raise exception 'pid_wajib'; end if;
    -- tidak menghapus apa pun: rahasia lama dicabut, perangkat lama ditolak, siswa boleh masuk ulang
    update peserta set reset_login = true,
      secret = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')
      where sesi_id = p_sesi and id = p_pid;
  else
    raise exception 'aksi_tidak_dikenal';
  end if;
  get diagnostics n = row_count;
  return jsonb_build_object('n', n);
end $$;

create or replace function siswa_gabung(p_token text, p_nama text, p_kelas text, p_absen int, p_nis text, p_rid text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s sesi; p peserta; nm text := trim(coalesce(p_nama, '')); kl text := upper(trim(coalesce(p_kelas, ''))); ns text := trim(coalesce(p_nis, ''));
        sec text; now_ms bigint := _now_ms(); ok boolean;
begin
  if length(nm) < 3 or length(nm) > 60 then raise exception 'nama_tidak_valid'; end if;
  if length(kl) < 1 or length(kl) > 20 then raise exception 'kelas_tidak_valid'; end if;
  if p_absen is null or p_absen < 1 or p_absen > 99 then raise exception 'absen_tidak_valid'; end if;
  select * into s from sesi where token = upper(trim(coalesce(p_token, '')));
  if not found then raise exception 'token_salah'; end if;
  if coalesce(s.policy->>'kelas', '') <> '' then
    select coalesce(bool_or(upper(trim(x)) = kl), false) into ok from unnest(string_to_array(s.policy->>'kelas', ',')) x;
    if not ok then raise exception 'kelas_tidak_diizinkan'; end if;
  end if;
  if s.policy->>'reqNIS' = 'true' and length(ns) < 4 then raise exception 'nis_wajib'; end if;
  select * into p from peserta where sesi_id = s.id and kelas = kl and absen = p_absen for update;
  if found then
    if p_rid is not null and p_rid = p.secret then
      update peserta set terakhir = now_ms where id = p.id;
      return jsonb_build_object('pid', p.id, 'secret', p.secret, 'policy', s.policy, 'judul', s.judul, 'sesi_id', s.id,
        'masuk', p.masuk, 'server_ms', now_ms, 'lanjut', true);
    end if;
    if p.reset_login then
      sec := case when p_rid ~ '^[0-9a-f]{32,128}$' then p_rid
                  else replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '') end;
      update peserta set secret = sec, reset_login = false, terakhir = now_ms where id = p.id;
      return jsonb_build_object('pid', p.id, 'secret', sec, 'policy', s.policy, 'judul', s.judul, 'sesi_id', s.id,
        'masuk', p.masuk, 'server_ms', now_ms, 'lanjut', true, 'reset', true,
        'viol', greatest(0, _int(p.state->>'viol', 0)), 'viol_dasar', p.viol_dasar, 'tambah_menit', p.tambah_menit,
        'sisa', case when p.state->>'phase' = 'run' then greatest(0, _int(p.state->>'sisa', 0)) else null end);
    end if;
    raise exception 'sudah_masuk';
  end if;
  if s.status = 'tutup' then raise exception 'sesi_tutup'; end if;
  sec := case when p_rid ~ '^[0-9a-f]{32,128}$' then p_rid
              else replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '') end;
  begin
    insert into peserta(sesi_id, nama, kelas, absen, nis, secret, masuk, terakhir)
    values (s.id, nm, kl, p_absen, ns, sec, now_ms, now_ms) returning * into p;
  exception when unique_violation then
    raise exception 'sudah_masuk';
  end;
  return jsonb_build_object('pid', p.id, 'secret', sec, 'policy', s.policy, 'judul', s.judul, 'sesi_id', s.id,
    'masuk', now_ms, 'server_ms', now_ms, 'lanjut', false);
end $$;
-- ============================================================
-- SIMNET v3: fungsi admin (pantau pengguna, kelola basis data, cadangan, perawatan)
-- Jalankan SETELAH supabase_setup.sql dan supabase_patch_v2.sql. Aman dijalankan ulang.
-- Semua fungsi admin_* hanya menerima kunci admin (bukan kunci guru biasa).
-- ============================================================

alter table pengaturan add column if not exists retensi_hari int not null default 0;  -- 0 = tidak hapus otomatis

create table if not exists akses_log(
  id bigserial primary key,
  waktu bigint not null default _now_ms(),
  dev text not null,
  jenis text not null check (jenis in ('kunjungan','siswa','guru'))
);
create index if not exists akses_log_waktu on akses_log(waktu);
alter table akses_log enable row level security;

create table if not exists audit_log(
  id bigserial primary key,
  waktu bigint not null default _now_ms(),
  aksi text not null,
  rincian text not null default ''
);
create index if not exists audit_log_waktu on audit_log(waktu);
alter table audit_log enable row level security;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on akses_log, audit_log from anon, authenticated;
    revoke all on sequence akses_log_id_seq, audit_log_id_seq from anon, authenticated;
  end if;
end $$;

create or replace function _audit(p_aksi text, p_rinci text) returns void
language sql security definer set search_path = public as $$
  insert into audit_log(aksi, rincian) values (left(p_aksi, 60), left(coalesce(p_rinci, ''), 300));
  delete from audit_log where waktu < _now_ms() - 180::bigint*86400000;
$$;

-- ---------- pencatatan kunjungan (anon; tanpa data pribadi, hanya kode acak perangkat) ----------
create or replace function catat_kunjungan(p_dev text, p_jenis text default 'kunjungan') returns jsonb
language plpgsql security definer set search_path = public as $$
declare n bigint := _now_ms();
begin
  if p_dev is null or p_dev !~ '^[0-9a-f]{24}$' or p_jenis not in ('kunjungan','siswa','guru') then
    return jsonb_build_object('ok', false);
  end if;
  -- satu catatan per perangkat per jenis tiap 5 menit; batas total 600 catatan per menit
  if exists (select 1 from akses_log where dev = p_dev and jenis = p_jenis and waktu > n - 300000) then
    return jsonb_build_object('ok', true, 'dup', true);
  end if;
  if (select count(*) from akses_log where waktu > n - 60000) >= 600 then
    return jsonb_build_object('ok', true, 'batas', true);
  end if;
  insert into akses_log(waktu, dev, jenis) values (n, p_dev, p_jenis);
  return jsonb_build_object('ok', true);
end $$;

-- ---------- statistik ----------
create or replace function admin_stat(p_key text, p_menit int default 5) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n bigint := _now_ms(); m int := greatest(1, least(coalesce(p_menit, 5), 120)); r jsonb;
begin
  perform _admin(p_key);
  select jsonb_build_object(
    'server_ms', n,
    'menit', m,
    'sesi_total', (select count(*) from sesi),
    'sesi_buka', (select count(*) from sesi where status = 'buka'),
    'peserta_total', (select count(*) from peserta),
    'peserta_aktif', (select count(*) from peserta where terakhir > n - m*60000 and status <> 'selesai'),
    'peserta_selesai', (select count(*) from peserta where status = 'selesai'),
    'peserta_terkunci', (select count(*) from peserta where terkunci),
    'guru_total', (select count(*) from guru_akun),
    'guru_aktif', (select count(*) from guru_akun where aktif),
    'kunjungan_hari_ini', (select count(distinct dev) from akses_log where jenis = 'kunjungan' and waktu > n - 86400000),
    'kunjungan_7_hari', (select count(distinct dev) from akses_log where jenis = 'kunjungan' and waktu > n - 7*86400000),
    'kunjungan_menit', (select count(distinct dev) from akses_log where jenis = 'kunjungan' and waktu > n - m*60000),
    'ukuran_db', pg_database_size(current_database()),
    'per_sesi', coalesce((select jsonb_agg(x order by (x->>'dibuat')::bigint desc) from (
        select jsonb_build_object('id', s.id, 'token', s.token, 'judul', s.judul, 'status', s.status, 'dibuat', s.dibuat,
          'peserta', count(p.id),
          'aktif', count(p.id) filter (where p.terakhir > n - m*60000 and p.status <> 'selesai'),
          'selesai', count(p.id) filter (where p.status = 'selesai')) x
        from sesi s left join peserta p on p.sesi_id = s.id group by s.id order by s.dibuat desc limit 30) q), '[]'::jsonb),
    'per_kelas', coalesce((select jsonb_agg(jsonb_build_object('kelas', kelas, 'peserta', c, 'aktif', a) order by kelas) from (
        select kelas, count(*) c, count(*) filter (where terakhir > n - m*60000 and status <> 'selesai') a
        from peserta group by kelas order by kelas limit 60) k), '[]'::jsonb),
    'harian', coalesce((select jsonb_agg(jsonb_build_object('hari', h, 'pengguna', u) order by h) from (
        select to_char(to_timestamp(waktu/1000.0) at time zone 'Asia/Jakarta', 'YYYY-MM-DD') h, count(distinct dev) u
        from akses_log where jenis = 'kunjungan' and waktu > n - 14*86400000 group by 1) d), '[]'::jsonb)
  ) into r;
  return r;
end $$;

-- ---------- kelola data ----------
create or replace function admin_sesi_daftar(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'token', s.token, 'judul', s.judul, 'status', s.status, 'dibuat', s.dibuat,
      'peserta', (select count(*) from peserta p where p.sesi_id = s.id),
      'selesai', (select count(*) from peserta p where p.sesi_id = s.id and p.status = 'selesai')) order by s.dibuat desc) from sesi s), '[]'::jsonb);
end $$;

create or replace function admin_peserta_daftar(p_key text, p_sesi uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nama', nama, 'kelas', kelas, 'absen', absen, 'nis', nis, 'status', status,
      'masuk', masuk, 'terakhir', terakhir, 'terkunci', terkunci, 'sudah_hasil', hasil is not null) order by kelas, absen)
    from peserta where sesi_id = p_sesi), '[]'::jsonb);
end $$;

create or replace function admin_peserta_hapus(p_key text, p_pid uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text;
begin
  perform _admin(p_key);
  select nama || ' / ' || kelas into a from peserta where id = p_pid;
  if not found then raise exception 'peserta_tidak_ada'; end if;
  delete from peserta where id = p_pid;
  perform _audit('hapus_peserta', a);
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_sesi_hapus_lama(p_key text, p_hari int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int; h int := coalesce(p_hari, -1);
begin
  perform _admin(p_key);
  if h < 0 or h > 3650 then raise exception 'hari_tidak_valid'; end if;
  delete from sesi where dibuat < _now_ms() - h::bigint*86400000;
  get diagnostics n = row_count;
  perform _audit('hapus_sesi_lama', n || ' sesi lebih tua dari ' || h || ' hari');
  return jsonb_build_object('ok', true, 'dihapus', n);
end $$;

create or replace function admin_sesi_hapus(p_key text, p_sesi uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  perform _admin(p_key);
  select token into t from sesi where id = p_sesi;
  if not found then raise exception 'sesi_tidak_ada'; end if;
  delete from sesi where id = p_sesi;
  perform _audit('hapus_sesi', t);
  return jsonb_build_object('ok', true);
end $$;

-- ---------- cadangan dan pemulihan ----------
create or replace function admin_ekspor(p_key text, p_sesi uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  perform _admin(p_key);
  select jsonb_build_object('format', 'simnet-cadangan', 'versi', 3, 'waktu', _now_ms(),
    'sesi', coalesce((select jsonb_agg(to_jsonb(s)) from sesi s where p_sesi is null or s.id = p_sesi), '[]'::jsonb),
    -- secret dan snap (tangkapan layar) sengaja tidak diekspor
    'peserta', coalesce((select jsonb_agg(to_jsonb(p) - 'secret' - 'snap') from peserta p where p_sesi is null or p.sesi_id = p_sesi), '[]'::jsonb))
  into r;
  perform _audit('ekspor', case when p_sesi is null then 'semua sesi' else 'satu sesi' end);
  return r;
end $$;

create or replace function admin_pulihkan(p_key text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s jsonb; p jsonb; ns int := 0; np int := 0; k int;
begin
  perform _admin(p_key);
  if p_data is null or jsonb_typeof(p_data) <> 'object' or p_data->>'format' is distinct from 'simnet-cadangan'
     or jsonb_typeof(p_data->'sesi') <> 'array' or jsonb_typeof(p_data->'peserta') <> 'array' then
    raise exception 'berkas_tidak_valid';
  end if;
  if jsonb_array_length(p_data->'sesi') > 500 or jsonb_array_length(p_data->'peserta') > 5000 then raise exception 'terlalu_besar'; end if;
  for s in select * from jsonb_array_elements(p_data->'sesi') loop
    begin
      insert into sesi(id, token, judul, status, policy, dibuat)
      values ((s->>'id')::uuid, upper(s->>'token'), left(coalesce(s->>'judul', ''), 200),
              case when s->>'status' in ('buka','tutup') then s->>'status' else 'tutup' end,
              coalesce(s->'policy', '{}'::jsonb), coalesce((s->>'dibuat')::bigint, _now_ms()))
      on conflict do nothing;
      get diagnostics k = row_count; ns := ns + k;
    exception when others then null; end;
  end loop;
  for p in select * from jsonb_array_elements(p_data->'peserta') loop
    begin
      insert into peserta(id, sesi_id, nama, kelas, absen, nis, secret, masuk, terakhir, status, terkunci, tambah_menit, paksa_akhir,
                          pesan, viol_dasar, state, hasil, nilai_guru)
      values ((p->>'id')::uuid, (p->>'sesi_id')::uuid, left(p->>'nama', 60), left(p->>'kelas', 30), (p->>'absen')::int, left(coalesce(p->>'nis', ''), 30),
              _acak(10) || _acak(10), coalesce((p->>'masuk')::bigint, 0), coalesce((p->>'terakhir')::bigint, 0),
              case when p->>'status' in ('masuk','mengerjakan','selesai') then p->>'status' else 'masuk' end,
              coalesce((p->>'terkunci')::boolean, false), coalesce((p->>'tambah_menit')::int, 0), coalesce((p->>'paksa_akhir')::boolean, false),
              coalesce(p->'pesan', '[]'::jsonb), coalesce((p->>'viol_dasar')::int, 0), coalesce(p->'state', '{}'::jsonb), p->'hasil', p->'nilai_guru')
      on conflict do nothing;
      get diagnostics k = row_count; np := np + k;
    exception when others then null; end;
  end loop;
  perform _audit('pulihkan', ns || ' sesi, ' || np || ' peserta');
  return jsonb_build_object('ok', true, 'sesi', ns, 'peserta', np);
end $$;

-- ---------- perawatan dan keamanan ----------
create or replace function admin_retensi(p_key text, p_hari int) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  if p_hari is null or p_hari < 0 or p_hari > 3650 then raise exception 'hari_tidak_valid'; end if;
  update pengaturan set retensi_hari = p_hari where id = 1;
  perform _audit('atur_retensi', p_hari || ' hari');
  return jsonb_build_object('ok', true);
end $$;

create or replace function admin_bersih(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r int; ns int := 0; na int; nl int; n bigint := _now_ms();
begin
  perform _admin(p_key);
  select retensi_hari into r from pengaturan where id = 1;
  if r > 0 then delete from sesi where dibuat < n - r::bigint*86400000; get diagnostics ns = row_count; end if;
  delete from akses_log where waktu < n - 90::bigint*86400000; get diagnostics na = row_count;
  delete from login_gagal where terakhir < n - 86400000; get diagnostics nl = row_count;
  perform _audit('bersih', ns || ' sesi, ' || na || ' akses, ' || nl || ' percobaan gagal');
  return jsonb_build_object('ok', true, 'sesi', ns, 'akses', na, 'login_gagal', nl);
end $$;

create or replace function admin_kesehatan(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c pengaturan; n bigint := _now_ms();
begin
  perform _admin(p_key);
  select * into c from pengaturan where id = 1;
  return jsonb_build_object(
    'server_ms', n,
    'pin_default', c.admin_pin_hash is null,
    'terkunci_sampai', c.kunci_sampai,
    'gagal_berturut', c.gagal,
    'retensi_hari', c.retensi_hari,
    'ukuran_db', pg_database_size(current_database()),
    'baris', jsonb_build_object('sesi', (select count(*) from sesi), 'peserta', (select count(*) from peserta),
       'akses_log', (select count(*) from akses_log), 'audit_log', (select count(*) from audit_log), 'login_gagal', (select count(*) from login_gagal)),
    'ukuran_tabel', jsonb_build_object('peserta', pg_total_relation_size('public.peserta'), 'sesi', pg_total_relation_size('public.sesi'),
       'akses_log', pg_total_relation_size('public.akses_log')),
    'gagal_24j', (select coalesce(sum(gagal), 0) from login_gagal where terakhir > n - 86400000),
    'guru_nonaktif', (select count(*) from guru_akun where not aktif),
    'guru_belum_pernah', (select count(*) from guru_akun where terakhir = 0),
    'sesi_buka_lama', (select count(*) from sesi where status = 'buka' and dibuat < n - 7*86400000));
end $$;

create or replace function admin_log(p_key text, p_batas int default 100) returns jsonb
language plpgsql security definer set search_path = public as $$
declare b int := greatest(1, least(coalesce(p_batas, 100), 500));
begin
  perform _admin(p_key);
  return jsonb_build_object(
    'audit', coalesce((select jsonb_agg(jsonb_build_object('waktu', waktu, 'aksi', aksi, 'rincian', rincian) order by waktu desc)
                       from (select * from audit_log order by waktu desc limit b) a), '[]'::jsonb),
    'akses', coalesce((select jsonb_agg(jsonb_build_object('waktu', waktu, 'dev', left(dev, 6), 'jenis', jenis) order by waktu desc)
                       from (select * from akses_log order by waktu desc limit b) a), '[]'::jsonb));
end $$;

-- Putar kunci: semua guru (termasuk admin) harus masuk ulang dengan PIN. Berguna bila perangkat hilang atau PIN bocor.
create or replace function admin_putar_kunci(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform _admin(p_key);
  update pengaturan set guru_key = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','') where id = 1;
  update guru_akun set kunci = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
  perform _audit('putar_kunci', 'semua sesi login guru dicabut');
  return jsonb_build_object('ok', true);
end $$;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on function _audit(text, text) from public, anon, authenticated;
    grant execute on function catat_kunjungan(text, text), admin_stat(text, int), admin_sesi_daftar(text), admin_peserta_daftar(text, uuid),
      admin_peserta_hapus(text, uuid), admin_sesi_hapus_lama(text, int), admin_sesi_hapus(text, uuid), admin_ekspor(text, uuid), admin_pulihkan(text, jsonb),
      admin_retensi(text, int), admin_bersih(text), admin_kesehatan(text), admin_log(text, int), admin_putar_kunci(text) to anon, authenticated;
  end if;
end $$;
