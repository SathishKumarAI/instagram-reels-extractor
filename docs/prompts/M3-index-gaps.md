```xml
<metadata>
  name: m3-index-gaps
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: M3 (PLAN-2027-02 section 4)
</metadata>

<role>
You are an ML engineer. Your goal is to find out, by measurement, whether indexing the
fields search ignores today makes search find more of the right reels.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 4 (M-F4, M3, "Do not do")
    src/reels_scrap/search.py (_reel_document, _row_texts, build_index, search)
    scripts/eval_search.py (exact and plain query sets, seed 7, n 200)
    docs/research/SEARCH-HYBRID-2027-01.md (the baseline numbers and the threats table)
  </files>
  <facts>
    _reel_document holds title, genre, summary, structured fields and transcript. It leaves out caption, tags, key_points and on_screen_text.
    Only 111 of 719 Claude records have key_points; 71% of the 31 local records do.
    A full CPU re-embed took 4 min 14 s (E1).
    The caption is NOT indexed, so a caption-based query set does not leak. Do not index the caption: that would leak the new set (plan, "Do not do").
  </facts>
</context>

<tasks>
  <task id="M3.1" order="1">
    <goal>A held-out query set and a baseline.</goal>
    <steps>
      1. Add a `caption` set to eval_search.py: the first sentence of a reel's caption (at least 6 words, hashtags and handles stripped), target that reel. Print aggregates only. -> verify: it builds 200 queries with seed 7.
      2. Copy the live index (output/search_index.npz and .json) and point a config at a scratchpad output dir with the live data dir read-only. Measure recall@8 and MRR for exact, plain and caption, hybrid mode. -> verify: exact and plain match SEARCH-HYBRID within 0.01.
    </steps>
    <done_when>Baseline table for 3 sets.</done_when>
  </task>
  <task id="M3.2" order="2">
    <goal>One change, measured.</goal>
    <steps>
      1. Add tags, key_points and on_screen_text to _reel_document (and so to the BM25 text). Do not add the caption. -> verify: a unit test shows the new fields in the document and the caption absent.
      2. Rebuild the index in your scratchpad output dir only (CPU, about 4 min). Re-run the 3 sets with the same seed. -> verify: numbers per set.
      3. Decide by the plan: caption-set recall@8 up 3 points or more, and exact and plain not down more than 1 point. -> verify: the decision is written with the numbers.
    </steps>
    <done_when>A decision with numbers; if it fails, revert the document change and keep only the caption set.</done_when>
  </task>
  <task id="M3.3" order="3">
    <goal>Write it down.</goal>
    <steps>
      1. Write docs/research/SEARCH-INDEX-FIELDS-2027-01.md: method, the table before and after, threats (key_points cover few records; the new set is still built from the library), the decision, and that the live index needs `reels-scrap index` to pick up the change. Add a row to docs/research/README.md. -> verify: doc_check 0 faults.
    </steps>
    <done_when>Full pytest exit 0; ruff clean.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT write to the main repo's output/: build the index only in your scratchpad.
- MUST NOT run any GPU job, model call, sync or Instagram request. The embedder is fastembed on CPU.
- MUST NOT index the caption.
- MUST print aggregates only: captions and titles are personal data.
- MUST NOT touch web/ (another agent owns it in this wave).
</rules>

<output_format>
Report under 40 lines: the before and after table (set x recall@8, MRR), the rebuild time, the decision, files changed, the final pytest and ruff lines, and the commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
