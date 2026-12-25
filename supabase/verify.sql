-- Read only. Run as project owner in SQL Editor.
with w as (
 select * from public.fs_spaces where id in ('2b15e3f2-1c36-48bf-ad93-848124b9c4a5','920bf3f3-ad6d-40c1-a789-36e859782151')
), p as (
 select w.id,project from w cross join lateral jsonb_array_elements(w.data->'projects') project
), t as (
 select p.id,project,task from p cross join lateral jsonb_array_elements(project->'tasks') task
)
select w.data->>'name' as workspace, w.version,
 (select count(*) from jsonb_object_keys(w.data->'members')) as members,
 (select count(*) from public.fs_signals s where s.id=w.id and s.version=w.version) as signals,
 (select count(*) from p where p.id=w.id) as projects,
 (select sum(jsonb_array_length(project->'columns')) from p where p.id=w.id) as columns,
 (select sum(jsonb_array_length(project->'messages')) from p where p.id=w.id) as messages,
 (select count(*) from t where t.id=w.id) as tasks,
 (select sum(jsonb_array_length(task->'checks')) from t where t.id=w.id) as checks,
 (select sum(jsonb_array_length(task->'comments')) from t where t.id=w.id) as comments,
 (select sum(jsonb_array_length(task->'history')) from t where t.id=w.id) as activities,
 (select sum(jsonb_array_length(task->'files')) from t where t.id=w.id) as attachments,
 jsonb_array_length(w.data->'alerts') as alerts,
 jsonb_array_length(w.data->'invites') as invitations,
 (select count(*) from t where t.id=w.id and not exists(select 1 from jsonb_array_elements(project->'columns') c where c->>'id'=task->>'column')) as invalid_columns,
 (select count(*) from t cross join lateral jsonb_array_elements_text(task->'assignees') a where t.id=w.id and not ((project->'roles') ? a)) as invalid_assignees,
 (select count(*) from t cross join lateral jsonb_array_elements(task->'files') f where t.id=w.id and not exists(select 1 from storage.objects where bucket_id='flowspace' and name=f->>'path')) as missing_files
from w order by w.id;
