-- Preferências opcionais de comunicação. Registros existentes começam sem consentimento.
-- Aplicar manualmente em homologação, revisar, depois aplicar em produção.
begin;

alter table public.artistas
  add column if not exists receber_comunicados_email boolean not null default false,
  add column if not exists comunicados_email_consent_at timestamptz;

comment on column public.artistas.receber_comunicados_email is
  'Opt-in separado para comunicados culturais por e-mail; false para cadastros existentes.';
comment on column public.artistas.comunicados_email_consent_at is
  'Data server-side em que o artista marcou o opt-in de e-mail no cadastro.';

commit;
