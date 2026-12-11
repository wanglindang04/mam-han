-- Correct the CMS mirror of pre-existing demo content. Learner rubrics are unchanged.
-- Only system-imported snapshots (published_by IS NULL) are repaired.
WITH canonical AS (
 SELECT c.id,jsonb_set(c.body,'{exercises}',jsonb_agg(
   item || jsonb_build_object('expected',e.private_rubric->>'answer') ORDER BY ordinal
 )) AS body
 FROM mam_han.admin_content c
 CROSS JOIN LATERAL jsonb_array_elements(c.body->'exercises') WITH ORDINALITY x(item,ordinal)
 JOIN mam_han.exercises e ON e.lesson_id=c.slug AND e.lesson_version=c.published_version AND e.position=x.ordinal
 WHERE c.kind='lesson' AND c.author_id IS NULL AND c.status='published'
 GROUP BY c.id,c.body
)
UPDATE mam_han.admin_content c SET body=canonical.body,revision=revision+1 FROM canonical WHERE c.id=canonical.id;
UPDATE mam_han.admin_content_versions v SET body=c.body FROM mam_han.admin_content c
WHERE v.content_id=c.id AND v.version=c.published_version AND c.author_id IS NULL AND c.kind='lesson' AND v.published_by IS NULL;
