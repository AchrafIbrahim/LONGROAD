
CREATE TABLE IF NOT EXISTS roadmap (
  id            SERIAL PRIMARY KEY,
  roadmap_name  VARCHAR(50) NOT NULL UNIQUE,
  slug          VARCHAR(50) NOT NULL UNIQUE
                CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);


CREATE TABLE IF NOT EXISTS projects (
  id                  SERIAL PRIMARY KEY,
  roadmap_id          INT NOT NULL REFERENCES roadmap(id),
  project_title       VARCHAR(150) NOT NULL,
  slug                VARCHAR(150) NOT NULL UNIQUE
                      CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  project_desc        TEXT,
  project_img         VARCHAR(255)
                      CHECK (project_img LIKE '/img/%'),
  project_difficulty  VARCHAR(20) NOT NULL DEFAULT 'beginner'
                      CHECK (project_difficulty IN ('beginner', 'intermediate', 'advanced')),
  project_path        VARCHAR(255) NOT NULL
                      CHECK (project_path LIKE '/projects/%'),
  sort_order          INT NOT NULL DEFAULT 0,
  is_published        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_roadmap_id
  ON projects (roadmap_id);

CREATE INDEX IF NOT EXISTS idx_projects_published_order
  ON projects (is_published, sort_order);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'longroad_app') THEN
    GRANT USAGE ON SCHEMA public TO longroad_app;
    GRANT SELECT ON roadmap, projects TO longroad_app;
  END IF;
END
$$;