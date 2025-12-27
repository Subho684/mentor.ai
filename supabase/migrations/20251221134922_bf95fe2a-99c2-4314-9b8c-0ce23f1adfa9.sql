-- Add subject column to study_sessions for tracking what topic was studied
ALTER TABLE public.study_sessions 
ADD COLUMN subject text;

-- Add notes column for optional session notes
ALTER TABLE public.study_sessions 
ADD COLUMN notes text;