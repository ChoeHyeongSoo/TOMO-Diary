create table person (
  id          uuid primary key default gen_random_uuid(),
  nickname    text not null check (char_length(nickname) between 1 and 20),
  token_hash  text not null unique,
  created_at  timestamptz not null default now()
);

create table diary (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null references person(id) on delete cascade,
  share_code          text not null unique check (char_length(share_code) = 10),
  admin_token_hash    text not null unique,
  self_mbti           text check (self_mbti is null or self_mbti ~ '^[EI][SN][TF][JP]$'),
  source_diary_id     uuid references diary(id) on delete set null,
  retro_submitted_at  timestamptz,
  created_at          timestamptz not null default now(),
  expires_at          timestamptz not null default now() + interval '180 days'
);
create index diary_expires_at_idx on diary (expires_at);
create index diary_owner_id_idx on diary (owner_id);

create table retro_answer (
  id           uuid primary key default gen_random_uuid(),
  diary_id     uuid not null references diary(id) on delete cascade,
  question_id  text not null,
  tag_id       text,
  custom_text  text check (custom_text is null or char_length(custom_text) between 1 and 20),
  note         text check (note is null or char_length(note) between 1 and 40),
  updated_at   timestamptz not null default now(),
  unique (diary_id, question_id),
  check ((tag_id is null) <> (custom_text is null))
);

create table participation (
  id                 uuid primary key default gen_random_uuid(),
  diary_id           uuid not null references diary(id) on delete cascade,
  person_id          uuid not null references person(id) on delete cascade,
  content            text not null check (content in ('retro', 'mbti')),
  message            text check (message is null or char_length(message) between 1 and 100),
  message_hidden_at  timestamptz,
  started_at         timestamptz not null default now(),
  submitted_at       timestamptz,
  revealed_at        timestamptz,
  guessed_correct    boolean,
  unique (diary_id, person_id, content)
);
create index participation_diary_content_idx on participation (diary_id, content);
create index participation_person_id_idx on participation (person_id);

create table friend_answer (
  id                uuid primary key default gen_random_uuid(),
  participation_id  uuid not null references participation(id) on delete cascade,
  question_id       text not null,
  tag_id            text,
  custom_text       text check (custom_text is null or char_length(custom_text) between 1 and 20),
  unique (participation_id, question_id),
  check ((tag_id is null) <> (custom_text is null))
);

alter table person        enable row level security;
alter table diary         enable row level security;
alter table retro_answer  enable row level security;
alter table participation enable row level security;
alter table friend_answer enable row level security;
