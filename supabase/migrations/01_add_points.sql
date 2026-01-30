-- Add points column to students table
alter table students add column points integer default 0 not null;

-- Ensure points are within 0-100 range (optional constraint, but good for integrity)
alter table students add constraint points_range check (points >= 0 and points <= 100);
