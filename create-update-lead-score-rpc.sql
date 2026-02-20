-- Create or replace the update_lead_score function
CREATE OR REPLACE FUNCTION public.update_lead_score(
  p_email TEXT,
  p_score_change INTEGER,
  p_behavior TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_new_score INTEGER;
  v_current_status TEXT;
  v_lead_record RECORD;
BEGIN
  -- Check if lead exists
  SELECT * INTO v_lead_record FROM public.lead_scores WHERE email = p_email;

  IF FOUND THEN
    -- Update existing lead
    UPDATE public.lead_scores
    SET 
      total_score = total_score + p_score_change,
      last_activity = now(),
      updated_at = now()
    WHERE email = p_email
    RETURNING total_score, status INTO v_new_score, v_current_status;
  ELSE
    -- Insert new lead
    INSERT INTO public.lead_scores (email, total_score, status, source)
    VALUES (p_email, p_score_change, 'cold', 'behavior_tracking')
    RETURNING total_score, status INTO v_new_score, v_current_status;
  END IF;

  -- Optional: Update status based on score thresholds
  IF v_new_score >= 100 AND v_current_status != 'hot' THEN
    UPDATE public.lead_scores SET status = 'hot' WHERE email = p_email;
    v_current_status := 'hot';
  ELSIF v_new_score >= 50 AND v_new_score < 100 AND v_current_status != 'warm' AND v_current_status != 'hot' THEN
    UPDATE public.lead_scores SET status = 'warm' WHERE email = p_email;
    v_current_status := 'warm';
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'new_score', v_new_score,
    'status', v_current_status
  );
END;
$$;
