# Statistical and data methodology

## General dataset
The original data pipeline and existing API snapshot are not independently verified. No source publication year or coverage claim is inferred from database records. Treat displayed results as experimental. Separate demo fixtures, source-backed research references and independently reviewed datasets. API retrieval timestamps indicate retrieval, not publication.

## Measures
- A record sum is the sum of selected stored counts, not necessarily a unique incident total. Categories can overlap.
- Rate = count / relevant population × 100,000. The current comparison API exposes an illustrative single-record rate only with a valid denominator. Combined and national rates remain unavailable until measures, populations and overlap are established.
- Missing observations are not zeros. Do not derive monthly or district data from annual state totals.
- Trends span available years; administrative and IPC/BNS classification changes may disrupt comparability. Never infer causation, rank actual safety, or use records to make individual-level predictions.
- Source-backed cybercrime counts refer to registered cases, not portal complaints or money lost. Conviction rates in the limited justice reference are published measures, not probabilities for individuals.

## Sources
NCRB: https://www.ncrb.gov.in/ ; Government open data: https://data.gov.in/ministrydepartment/National%20Crime%20Records%20Bureau%20%28NCRB%29 ; MoSPI: https://www.mospi.gov.in/ ; Survey of India: https://onlinemaps.surveyofindia.gov.in/ .

For new data retain source URL, report and table, publication date, original checksum, geographic vintage, legal classification, units, numerator and denominator definitions. Validate using the offline pipeline and independently reconcile against source. Keep source-backed references separate until production migration is approved.
