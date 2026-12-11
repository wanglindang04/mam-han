ALTER TABLE mam_han.users ADD COLUMN disabled_at timestamptz;
ALTER TABLE mam_han.users ADD COLUMN password_change_required boolean NOT NULL DEFAULT false;
ALTER TABLE mam_han.users ADD COLUMN bootstrap_expires_at timestamptz;
ALTER TABLE mam_han.lessons ADD COLUMN retired_at timestamptz;
ALTER TABLE mam_han.lesson_versions ADD COLUMN title text;
ALTER TABLE mam_han.lesson_versions ADD COLUMN summary text;
UPDATE mam_han.lesson_versions v SET title=l.title,summary=l.summary FROM mam_han.lessons l WHERE l.id=v.lesson_id;

INSERT INTO mam_han.roles(key) VALUES ('ContentAuthor'),('ContentReviewer'),('ContentPublisher'),('Support') ON CONFLICT DO NOTHING;
INSERT INTO mam_han.role_permissions(role_key,permission)
SELECT 'SystemAdmin',p FROM unnest(ARRAY['Admin.Access','Admin.Dashboard','Content.Read','Content.CreateDraft','Content.Edit','Content.Review','Content.Publish','Content.DeleteDraft','Media.Manage','Curriculum.Manage','User.SupportRead','User.Manage','User.AssignRole','Audit.Read','Case.Manage']) p ON CONFLICT DO NOTHING;
INSERT INTO mam_han.role_permissions(role_key,permission)
SELECT r,p FROM unnest(ARRAY['ContentAuthor','ContentReviewer','ContentPublisher','Support']) r CROSS JOIN unnest(ARRAY['Admin.Access','Admin.Dashboard']) p ON CONFLICT DO NOTHING;
INSERT INTO mam_han.role_permissions(role_key,permission) VALUES
('ContentAuthor','Content.Read'),('ContentAuthor','Content.CreateDraft'),('ContentAuthor','Content.Edit'),('ContentAuthor','Content.DeleteDraft'),
('ContentReviewer','Content.Read'),('ContentReviewer','Content.Review'),
('ContentPublisher','Content.Read'),('ContentPublisher','Content.Publish'),
('Support','User.SupportRead'),('Support','Case.Manage') ON CONFLICT DO NOTHING;

CREATE TABLE mam_han.admin_content (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL,
 slug text NOT NULL, title text NOT NULL, summary text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','in_review','changes_requested','approved','scheduled','published','retired')),
 body jsonb NOT NULL, revision integer NOT NULL DEFAULT 1,
 published_version smallint, author_id uuid REFERENCES mam_han.users ON DELETE SET NULL,
 reviewed_by uuid REFERENCES mam_han.users ON DELETE SET NULL,
 scheduled_at timestamptz, scheduled_by uuid REFERENCES mam_han.users ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(kind,slug)
);
CREATE INDEX admin_content_queue_idx ON mam_han.admin_content(kind,status,updated_at DESC);
CREATE TABLE mam_han.admin_content_versions (
 content_id uuid NOT NULL REFERENCES mam_han.admin_content ON DELETE RESTRICT,
 version smallint NOT NULL, title text NOT NULL,summary text NOT NULL,body jsonb NOT NULL,
 published_by uuid REFERENCES mam_han.users ON DELETE SET NULL,published_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(content_id,version)
);
CREATE TABLE mam_han.admin_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id uuid REFERENCES mam_han.users ON DELETE SET NULL,action text NOT NULL,
 entity_type text NOT NULL,entity_id text NOT NULL,reason text NOT NULL,
 metadata jsonb NOT NULL DEFAULT '{}',created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_audit_recent_idx ON mam_han.admin_audit(created_at DESC,id DESC);
CREATE INDEX admin_audit_entity_idx ON mam_han.admin_audit(entity_type,entity_id);
CREATE TABLE mam_han.admin_imports (
 actor_id uuid NOT NULL REFERENCES mam_han.users ON DELETE CASCADE,
 idempotency_key uuid NOT NULL,payload_hash text NOT NULL,result jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(actor_id,idempotency_key)
);
CREATE TABLE mam_han.runtime_settings (
 key text PRIMARY KEY,value jsonb NOT NULL,revision integer NOT NULL DEFAULT 1,
 updated_by uuid REFERENCES mam_han.users ON DELETE SET NULL,updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO mam_han.runtime_settings(key,value) VALUES ('registrationEnabled','true'),('trialEnabled','true');
CREATE TABLE mam_han.admin_cases (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),kind text NOT NULL CHECK(kind IN ('support','content_issue','moderation')),
 title text NOT NULL,description text NOT NULL, status text NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_progress','resolved','rejected')),
 user_id uuid REFERENCES mam_han.users ON DELETE SET NULL,assigned_to uuid REFERENCES mam_han.users ON DELETE SET NULL,
 resolution text NOT NULL DEFAULT '',revision integer NOT NULL DEFAULT 1,
 created_by uuid REFERENCES mam_han.users ON DELETE SET NULL,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_cases_status_idx ON mam_han.admin_cases(kind,status,updated_at DESC);
CREATE TABLE mam_han.admin_media (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),filename text NOT NULL,content_type text NOT NULL DEFAULT 'image/webp',
 bytes bytea NOT NULL,sha256 text NOT NULL UNIQUE,width integer NOT NULL,height integer NOT NULL,
 source text NOT NULL,license text NOT NULL,created_by uuid REFERENCES mam_han.users ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO mam_han.admin_content(kind,slug,title,summary,status,body,published_version)
SELECT 'lesson',l.id,l.title,l.summary,'published',jsonb_build_object(
 'position',l.position,'prerequisiteId',l.prerequisite_id,'passPercent',v.pass_percent,'source',v.source,'license','project-original-demo',
 'exercises',(SELECT jsonb_agg(jsonb_build_object('type',e.type,'prompt',e.prompt,'cue',e.cue,'options',COALESCE(e.public_config->'options','[]'::jsonb),
 'expected',e.private_rubric->>'expected','feedback',e.private_rubric->>'feedback','reviewTargetId',e.review_target_id,'skill',e.skill) ORDER BY e.position)
 FROM mam_han.exercises e WHERE e.lesson_id=l.id AND e.lesson_version=l.current_version)),l.current_version
FROM mam_han.lessons l JOIN mam_han.lesson_versions v ON(v.lesson_id,v.version)=(l.id,l.current_version) WHERE NOT l.guest_trial;
INSERT INTO mam_han.admin_content(kind,slug,title,status,body,published_version)
SELECT 'vocabulary',t.id,t.glyph,'published',jsonb_build_object('glyph',t.glyph,'traditional',COALESCE(t.traditional_glyph,''),'pinyin',t.pinyin,'meaningVi',t.meaning_vi,'meaningEn',t.meaning_en,'source','original-demo','license','project-original-demo'),1
FROM mam_han.review_targets t;
INSERT INTO mam_han.admin_content_versions(content_id,version,title,summary,body)
SELECT id,published_version,title,summary,body FROM mam_han.admin_content;
