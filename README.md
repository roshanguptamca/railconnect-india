# RailConnect India

Public single-page railway journey finder. General quota only, direct or one change, with station codes and travel dates. Availability is obtained from an authorized provider configured through the server environment, or imported from user-supplied JSON snapshots. No passenger details or account required. Verify every ticket on IRCTC. No booking automation.

Provider configuration: RAIL_API_URL (HTTPS endpoint accepting sourceStationCode, destinationStationCode, dateOfJourney in DD-MM-YYYY), optional RAIL_API_TOKEN (authorized bearer token). The endpoint must return a trainList under data, with availabilityCache, duration in minutes and station codes. Without configuration, import JSON snapshots. Never commit credentials.
