# Data governance

- **Sourcing:** every dataset has a source and licence in `datasets/registry`. No licence, no training.
- **Privacy:** no personal data, credentials or private chats. Playground conversations are stored in the lab's own
  SQLite database (`AIL_DATABASE_PATH`) under an anonymous per browser id, and can be cleared or deleted by the visitor.
  Tell visitors this before you deploy, and add accounts and retention rules before storing anything sensitive.
- **Quality:** record filtering and deduplication.
- **Contamination:** evaluation sets must be excluded from training. Record how you checked.
- **Hosted models:** the platform does not send data to third party AI APIs.
