# RAG

[RAG.d2](./RAG.d2)

## Architecture

The end-to-end retrieval-augmented generation architecture:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./RAG.d2".layers.1_architecture
_markdown: null
_quality: null
```

## Self-RAG

A variant where the model decides when to retrieve and critiques its own output:

```render d2
vars: @"../../../vars.d2"
vars: {d2-config.layout-engine: elk; d2-config.dark-theme-id: 200}
classes: @"../../../classes"
classes: @"../../../tags"
...@"./RAG.d2".layers.2_self_rag_pattern
_markdown: null
_quality: null
```

## 3_corrective_rag_pattern

```yaml
nodes:
  "board": {"label": "Corrective RAG (CRAG)"}
  "wiki": {"link": "https://en.wikipedia.org/wiki/Retrieval-augmented_generation", "class": "_link", "label": "Wiki"}
  "retrieval_evaluator": {"class": "cond", "label": "Retrieval Evaluator"}
  "web_search_fallback": {"label": "Web Search Fallback"}
  "document_refiner": {"label": "Document Refiner"}
edges:
  - {"from": "retrieval_evaluator", "to": "web_search_fallback", "label": "if low confidence"}
  - {"from": "retrieval_evaluator", "to": "document_refiner", "label": "if adequate"}
  - {"from": "web_search_fallback", "to": "document_refiner", "label": "additional context"}
```
<!-- what is this weird blend of yaml and d2?-->

## 4_agentic_rag_pattern

```yaml
nodes:
  "board": {"label": "Agentic RAG"}
  "planning_agent": {"label": "Planning Agent (Query Decomposition)"}
  "retrieval_agent": {"label": "Retrieval Agent (Multi-source Search)"}
  "reasoning_agent": {"label": "Reasoning Agent (Synthesis & Logic)"}
  "action_agent": {"label": "Action Agent (Tool Usage)"}
edges:
  - {"from": "planning_agent", "to": "retrieval_agent", "label": "sub-queries"}
  - {"from": "retrieval_agent", "to": "reasoning_agent", "label": "evidence"}
  - {"from": "reasoning_agent", "to": "action_agent", "label": "action plan"}
  - {"from": "action_agent", "to": "planning_agent", "label": "feedback loop"}
```
<!-- what is this weird blend of yaml and d2?-->

## 5_multimodal_rag_pattern

```yaml
nodes:
  "board": {"label": "Multimodal RAG"}
  "wiki": {"link": "https://en.wikipedia.org/wiki/Multimodal_learning", "class": "_link", "label": "Wiki"}
  "text_embedder": {"label": "Text Embedder"}
  "image_embedder": {"label": "Image Embedder"}
  "audio_embedder": {"label": "Audio Embedder"}
  "unified_vector_store": {"class": "obj_db", "label": "Unified Vector Store"}
  "multimodal_llm": {"label": "Multimodal LLM (GPT-4V, Gemini)"}
edges:
  - {"from": "text_embedder", "to": "unified_vector_store"}
  - {"from": "image_embedder", "to": "unified_vector_store"}
  - {"from": "audio_embedder", "to": "unified_vector_store"}
  - {"from": "unified_vector_store", "to": "multimodal_llm", "label": "multimodal context"}
```
<!-- what is this weird blend of yaml and d2?-->

## 6_evaluation

```yaml
nodes:
  "grid-rows": {"label": "3"}
  "retrieval_metrics": {"label": "Retrieval Evaluation"}
  "retrieval_metrics.precision": {"label": "Precision@k (Relevant of Retrieved)", "shape": "oval"}
  "retrieval_metrics.precision.wiki": {"link": "https://en.wikipedia.org/wiki/Precision_and_recall", "class": "_link", "label": "Wiki"}
  "retrieval_metrics.recall": {"label": "Recall@k (Retrieved of Relevant)", "shape": "oval"}
  "retrieval_metrics.recall.wiki": {"link": "https://en.wikipedia.org/wiki/Precision_and_recall", "class": "_link", "label": "Wiki"}
  "retrieval_metrics.mrr": {"label": "Mean Reciprocal Rank (First Relevant Result)", "shape": "oval"}
  "retrieval_metrics.mrr.wiki": {"link": "https://en.wikipedia.org/wiki/Mean_reciprocal_rank", "class": "_link", "label": "Wiki"}
  "generation_metrics": {"label": "Generation Evaluation"}
  "generation_metrics.faithfulness": {"label": "Faithfulness (Grounded in Context)", "shape": "oval"}
  "generation_metrics.answer_relevance": {"label": "Answer Relevance (Addresses the Query)", "shape": "oval"}
  "generation_metrics.hallucination_rate": {"label": "Hallucination Rate (Unsupported Claims)", "shape": "oval"}
  "generation_metrics.hallucination_rate.wiki": {"link": "https://en.wikipedia.org/wiki/Hallucination_(artificial_intelligence)", "class": "_link", "label": "Wiki"}
  "e2e_metrics": {"label": "End-to-End Evaluation"}
  "e2e_metrics.user_satisfaction": {"label": "User Satisfaction (Thumbs Up/Down)", "shape": "oval"}
  "e2e_metrics.task_completion": {"label": "Task Completion (Success Rate)", "shape": "oval"}
  "e2e_metrics.latency": {"label": "Response Latency (Time to Answer)", "shape": "oval"}
  "e2e_metrics.cost_efficiency": {"label": "Cost Efficiency (\\$/Query)", "shape": "oval"}
```
<!-- what is this weird blend of yaml and d2?-->

## Architecture components

The layers of the architecture board, top to bottom:

* **User**
* **Chat Interface** (Web/Mobile/API)
* **Orchestration Layer** (Gateway, Routing, Prompt Engineering) - [wiki/Orchestration_(computing)](https://en.wikipedia.org/wiki/Orchestration_(computing))
* **Knowledge Retrieval** (Similarity Search)
* **Vector Database** - [wiki](https://en.wikipedia.org/wiki/Vector_database)
* **Ingestion Pipeline** (Chunk → Embed)
* **Data Sources** (PDFs, Docs, APIs)
* **LLM Generation** (+ Validation) - [wiki](https://en.wikipedia.org/wiki/Large_language_model)
* **Memory & Caches** - [wiki](https://en.wikipedia.org/wiki/Cache_(computing))
* **Security & Monitoring**

## Related Links

- [wiki/Retrieval-augmented_generation](https://en.wikipedia.org/wiki/Retrieval-augmented_generation)
