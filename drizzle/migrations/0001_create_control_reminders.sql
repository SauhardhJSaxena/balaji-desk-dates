CREATE TABLE public.control_reminders (
 client_id text PRIMARY KEY DEFAULT 'balaji-ship-cargo',
 body text NOT NULL DEFAULT '' CHECK (char_length(body) <= 10000),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.control_reminders TO service_role;
ALTER TABLE public.control_reminders ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.control_reminders IS 'Private agency reminders; accessed only by server handlers after validating the Control session.';