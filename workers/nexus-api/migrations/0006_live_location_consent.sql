CREATE TABLE live_location_consents (
  event_id TEXT NOT NULL REFERENCES live_events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  PRIMARY KEY(event_id,user_id)
);
CREATE INDEX live_location_consents_active ON live_location_consents(event_id,expires_at,revoked_at);

-- Keep sharing disabled unless a member explicitly grants event-specific consent.
CREATE TRIGGER live_events_default_sharing_off
AFTER INSERT ON live_events
BEGIN
  UPDATE live_events SET sharing_enabled=0 WHERE id=NEW.id;
END;

-- Existing grants cannot be carried forward into the consent-based model.
UPDATE live_events SET sharing_enabled=0;
DELETE FROM live_locations;
