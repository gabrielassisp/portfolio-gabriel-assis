'use strict';
// English case studies (loaded by en/index.html before app.js)
window.CASES_EN = {
  clash: {
    kicker: 'PUBLIC PROJECT · DATA STREAMING',
    title: 'Clash Royale live: streaming with Kafka',
    intro: 'A streaming pipeline built on the official Clash Royale API. It follows the top 200 Path of Legends players, publishes every new match as an event to Kafka and shows on a dashboard which cards and decks are used the most, which ones win the most and who is climbing the ranking.',
    metrics: [['1,449', 'matches in 24 h'], ['304', 'distinct decks in the period'], ['9', 'tests on GitHub Actions']],
    sections: [
      ['The problem', 'The API has no live-match endpoint: each player only exposes their last 25 matches, and the same match shows up in both players\u2019 logs. To measure usage and win rate without counting anything twice, the pipeline has to collect in rounds, identify every match and make sure the load never duplicates data.'],
      ['How it works', 'A Python producer reads the ranking every 10 minutes and each player\u2019s battle log in continuous rounds, staying within the API rate limit. New matches become JSON events on Kafka topics. A consumer writes them in batches to PostgreSQL, where SQL functions compute the metrics per time window. The Streamlit dashboard refreshes every 30 seconds. Everything runs with Docker Compose.'],
      ['Engineering decisions', ['The match id is a hash of the timestamp and both player tags in sorted order, so both sides produce the same id and the match counts once.', 'The deck id is a hash of the 8 sorted card ids, so the same deck in a different order counts as one.', 'The consumer only commits the Kafka offset after the database commit, and the ON CONFLICT DO NOTHING load can be replayed without duplicates.', 'Win rate is shown only for decks with a minimum number of matches, so a deck with 2 games never shows up at 100%.', 'Old matches are cleaned up automatically to fit the free database tier.']],
      ['What the data showed', 'The most played deck in the period, with 181 matches, had the lowest win rate: 44.8%. Much less popular decks won more than 59% of their games.'],
      ['Limitations', 'The API key only works from a registered IP, so collection runs on a local machine. Next steps are a dead-letter topic for failed messages and running on a VM with a static IP.']
    ],
    path: 'Clash Royale API → Python producer → Kafka → consumer → PostgreSQL → Streamlit',
    images: [['assets/clash/cartas.webp', 'Most used cards'], ['assets/clash/dispersao.webp', 'Usage × win rate per card'], ['assets/clash/decks.webp', 'Most used decks'], ['assets/clash/ranking.webp', 'Top players ranking']],
    note: 'Data from the official Clash Royale API. Personal project, not affiliated with Supercell.',
    links: [{ label: 'View code on GitHub', url: 'https://github.com/gabrielassisp/clash-royale-streaming' }]
  },
  brazil: {
    kicker: 'PUBLIC PROJECT · OPERATIONS AND RELIABILITY',
    title: 'Brazilian economic indicators pipeline',
    intro: 'While the Transparency pipeline shows the full engineering, this one shows operations: a small pipeline that runs every day unattended, rejects bad data before writing it and keeps cost under control. Three public sources (IBGE, Central Bank of Brazil and World Bank), loaded into BigQuery and modeled with dbt.',
    metrics: [['75', 'real observations per run'], ['16', 'dbt tests passing'], ['61', 'Python tests']],
    sections: [
      ['The problem', 'Economic indicators come from APIs with different formats, frequencies and revision rules. The goal was to bring them together in a reliable dataset, with no hidden synthetic data and no runaway cost.'],
      ['What I built', ['Strict extraction from the three APIs, validating coverage, uniqueness and finite values before loading.', 'Batch load into BigQuery, into a partitioned and clustered bronze table.', 'Layered dbt models (staging, intermediate, marts) with data quality tests.', 'Daily run on GitHub Actions with OIDC authentication (no service account key) and a bytes-per-query limit.']],
      ['Evidence', 'Real run on 10/29/2026 and automatic push-triggered run on 11/02/2026, both with 75 records and 16 dbt tests passing. The run JSON files are in the repository\u2019s evidence folder.'],
      ['What I learned', 'Separating test mode (fixtures) from real mode keeps fake data from reaching the dataset unnoticed, and cost guards need to exist from day one.']
    ],
    path: 'Public APIs → validation → NDJSON → BigQuery (bronze) → dbt (silver/gold) → query with byte limit',
    links: [{ label: 'View code on GitHub', url: 'https://github.com/gabrielassisp/Brazil-Pipeline-Project' }]
  },
  transparencia: {
    kicker: 'PUBLIC PROJECT · RUNNING ON GCP',
    title: 'Brazilian government Transparency Portal pipeline',
    intro: 'A pipeline over public data from the Brazilian federal government. Its architecture follows the data platform I built at work with Airflow, dbt and PostgreSQL, rewritten from scratch against a public API and moved to GCP.',
    metrics: [['29.9k', 'rows in the monthly Bolsa Família fact (MG)'], ['12 of 12', 'dbt models and tests passing on BigQuery'], ['836 s → 321 s', 'load time, by skipping unneeded pages']],
    sections: [
      ['The problem', 'The Transparency Portal API paginates results and rate-limits requests: 700 per minute between midnight and 6 a.m., 400 the rest of the day and 180 on restricted endpoints. A naive ingestion hits the limit, loses pages or duplicates data on reprocessing.'],
      ['How it works', 'A Python client walks the pages, spaces out calls and retries the ones that fail with 429 or 5xx. Each run writes the raw JSON as Parquet to a year/month partition on GCS. In BigQuery, dbt types the data (silver) and builds the star schema (gold). Airflow orchestrates everything and Terraform creates the infrastructure.'],
      ['Engineering decisions', ['Idempotent ingestion: reprocessing a month only overwrites that partition.', 'The same DAG handles the monthly load and the historical backfill (catchup).', 'Bronze keeps the raw JSON, so API changes do not break ingestion.', 'Incremental models with merge, partitioned by month and clustered by municipality.', 'A 5 GB per-query cost guard in the dbt profile.']],
      ['Status', 'The pipeline runs end to end on GCP through GitHub Actions: Terraform manages the bucket, datasets and external tables, the load writes Parquet to Cloud Storage and dbt build runs automatically at the end of each load, with incremental merge and tests. Spending by agency keeps change history with SCD type 2.'],
      ['Dashboard', 'Power BI reads the gold tables directly from BigQuery with a read-only service account. It has three pages: a summary of both sources, Bolsa Família in Minas Gerais (latest month\u2019s amount and beneficiaries, month-over-month change, municipality ranking) and federal spending (committed, paid, outstanding, execution rate and year-over-year change by agency). Measures live in their own DAX table.']
    ],
    path: 'API / monthly files → Python → GCS (bronze) → BigQuery + dbt (silver, gold) → Power BI',
    images: [['assets/dashboard/resumo.webp', 'Summary'], ['assets/dashboard/bolsa-familia.webp', 'Bolsa Família in Minas Gerais'], ['assets/dashboard/despesas.webp', 'Federal spending']],
    note: 'Public data from the Brazilian Office of the Comptroller General (CGU), accessed with a free key. The code is open on GitHub.',
    links: [{ label: 'View code on GitHub', url: 'https://github.com/gabrielassisp/transparencia-data-pipeline' }]
  },
  lakehouse: {
    kicker: 'CLOUD LAB · VALIDATED IN NOVEMBER 2026',
    title: 'Sales lakehouse in the cloud',
    intro: 'A sales processing lab that keeps metrics correct when events are corrected or arrive out of order. It uses eight fictitious events.',
    metrics: [['38', 'automated tests'], ['8 events', 'fictitious data'], ['R$ 250.00', 'final revenue verified']],
    images: [['assets/lakehouse-historico.webp', 'DESCRIBE HISTORY and time travel on the Silver table in Databricks Free Edition: version 2 (OPTIMIZE) is Databricks\u2019 automatic compaction']],
    sections: [
      ['The problem', 'A sale can be corrected or deleted after the first load. Reinserting everything duplicates revenue, and applying an old event undoes the correction. The pipeline has to know which state is the valid one.'],
      ['Architecture', 'Events were loaded into BigQuery Sandbox, exported as JSON and copied manually to a Volume in Databricks Free Edition. PySpark and Delta Lake process the bronze, silver and gold layers.'],
      ['Engineering decisions', ['Silver has one row per sale and only accepts newer versions.', 'Deletions become tombstones, so an old event cannot bring a sale back.', 'Monetary values are stored as integer cents.', 'Invalid events go to quarantine and block the silver update.', 'Gold is a view of active sales.']],
      ['What was verified', 'Revenue went from R$ 350.00 to R$ 250.00 after a correction, a deletion and an insertion, and stayed at R$ 250.00 with late events and with the replay. An invalid batch did not change silver. The Databricks job finished successfully in 2 min 56 s.'],
      ['Tests', 'GitHub Actions runs the 38 tests, the package build and the replay demo on Python 3.11 and 3.13. The PySpark run was validated separately in the workspace.'],
      ['Limitations', 'The copy from GCP to Databricks is manual, and bronze is fully reread on every run, with no incremental checkpoint. The data is synthetic and there is no scale test. Next steps are automating the transfer and storing run metrics.']
    ],
    path: 'BigQuery Sandbox → JSON export → Volume → Bronze → Silver → Gold',
    note: 'GCP ran without active billing. The code is open on GitHub.',
    links: [{ label: 'View code on GitHub', url: 'https://github.com/gabrielassisp/lakehouse-vendas' }]
  },
  sql: {
    kicker: 'PUBLIC PROJECT · SQL AND BUSINESS RULES',
    title: 'Gym enrollment classification and member recovery',
    intro: 'In a fictitious gym chain, counting enrollments per sales rep means separating new sales, returning members and what the retention team recovered. The system records this as free text. The query reads that log and returns one row per enrollment, already classified.',
    sections: [
      ['The problem', 'An enrollment canceled within a few days should not count as a sale. A returning member shows up as a new enrollment. And a retention recovery only becomes visible by joining two log events within a time window. Counting only new enrollments gets commissions wrong and hides the retention team\u2019s work.'],
      ['How the query solves it', ['Regex classifies each log line and extracts the enrollment numbers it mentions.', 'LAG over each member\u2019s events to see what happened right before, and two events before to rule out branch transfers.', 'One CTE per rule, each with its own time window (10 days for plan changes, 2 days for renewals).', 'ROW_NUMBER per enrollment with explicit priority, instead of chains of NOT IN between rules.']],
      ['Validation', 'A hand-written scenario for each rule and each exception: cancellation within 5 days, data entry error, enrollment via the app, branch transfer, plan change outside the window and an enrollment that matches two rules. There are 15 pytest tests, and CI runs them on every push.']
    ],
    path: 'Free-text log → regex + LAG → rules with time windows → one row per enrollment',
    images: [['assets/sql-antes-depois-completo.webp', 'Before and after in PostgreSQL (DBeaver)']],
    metrics: [['15', 'tests passing'], ['4', 'classifications'], ['629', 'fictitious enrollments']],
    links: [{ label: 'View code on GitHub', url: 'https://github.com/gabrielassisp/sql-academia-matriculas' }]
  }
};
