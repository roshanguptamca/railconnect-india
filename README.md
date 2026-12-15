# RailConnect India

Public single-page railway journey finder. General quota only, direct or one change, with station codes and travel dates. No passenger details or account required. Verify every ticket on IRCTC. No booking automation.

## Railway API contract

Default upstream: GET https://api.guidewisy.com/tainserrhc

Query parameters:
- sourceStationCode: STA
- destinationStationCode: LTT
- dateOfJourney: 16-12-2026 (DD-MM-YYYY, IST)

Accept: application/json. No authentication required by default. Optional RAIL_API_TOKEN adds a bearer token; RAIL_API_URL overrides the endpoint. Never commit credentials.

Example response (illustrative, not live availability):

```json
{"data":{"trainList":[{"trainNumber":"12345","trainName":"Example Express","fromStnCode":"STA","toStnCode":"LTT","departureTime":"07:35","arrivalTime":"10:00","duration":1585,"hasDeparted":false,"availabilityCache":{"3A":{"quota":"GN","availability":"AVAILABLE-0007","fare":880,"cacheTime":"2026-12-15T06:00:00+05:30"}}}]}}
```

Duration is in minutes, including overnight travel. Return an empty trainList for a successful search with no trains, and an appropriate HTTP error for provider failure. RAC statuses begin with RAC. General quota entries use GN. The Vercel adapter adds the requested ISO journey date to availability entries and excludes non-GN entries. The frontend matches exact intermediate station codes and allows 90–720 minute transfers.

The upstream service must be implemented independently before live search can work.
