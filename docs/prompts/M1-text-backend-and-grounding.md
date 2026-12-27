```xml
<metadata>
  name: m1-text-backend-and-grounding
  date: 2026-12-28
  repo: instagram-reels-extractor
  tasks: M1 (PLAN-2027-02 section 4), COD-738
</metadata>

<role>
You are an ML engineer. Your goal is that chat and topic synthesis work under every
config, and that the repo can measure how many extracted facts the inputs support.
</role>

<context>
  <files>
    docs/prompts/README.md (rules for every agent: read it first)
    docs/PLAN-2027-02.md section 4 (M-F1, M-F3)
    .claude/skills/measuring-extraction-changes/SKILL.md
    src/reels_scrap/chat/rag.py:83, src/reels_scrap/knowledge/synthesize.py:24, src/reels_scrap/llm.py:29-33, src/reels_scrap/config.py
    docs/research/BENCH-2026-08-06.md (the arms, and the qwen3vl-4b "kitchen ban" invented fact)
  </files>
  <facts>
    rag.py and synthesize.py pass cfg.extract.vision_backend to llm.claude_text, which accepts only "claude-cli" or "api".
    config-local.yaml sets vision_backend "local", so chat and topic synthesis fail under it.
    Every existing metric counts volume or recall. Nothing counts facts that the caption, transcript, on_screen_text or OCR do not support.
    Stored variants per reel: 0 for 65 reels, 1 for 599, 2 for 59, 3 or more for 32. Arms include local, claude-cli, qwen3vl-8b, qwen3vl-4b, qwen3vl-2b, reels-vision, gemma4-12b, minicpm-v45.
  </facts>
</context>

<tasks>
  <task id="M1.1" order="1">
    <goal>A text backend separate from the vision backend.</goal>
    <steps>
      1. Write a failing test: with vision_backend "local", the chat answer path calls claude_text with a backend it accepts. Stub claude_text. -> verify: it fails on origin/main.
      2. Add a text backend setting. If it is not set, use the vision backend when that is "claude-cli" or "api", else "claude-cli". Use it in rag.py and synthesize.py. -> verify: the test passes; the default behaviour under config.yaml does not change.
    </steps>
    <done_when>The test passes; USAGE.md documents the setting.</done_when>
  </task>
  <task id="M1.2" order="2">
    <goal>A grounding metric, with no model.</goal>
    <steps>
      1. Write scripts/grounding_check.py: for each fact of each stored record or variant, compute token overlap with the record's caption, transcript, on_screen_text and ocr_text. Call a fact unsupported below a threshold you set from the data. Read-only; print aggregates per arm only. -> verify: it runs on the live data/ in under 60 s.
      2. Check that it separates the 08-06 arms: the qwen3vl-4b invented fact must score unsupported. -> verify: per-arm unsupported share, reported.
      3. Add a test on 3 hand-made records: supported, paraphrased, invented. -> verify: invented scores unsupported.
      4. Write docs/research/GROUNDING-2027-01.md with the method, the numbers per arm, and the threats to validity (paraphrase, translated transcripts). -> verify: doc_check passes.
    </steps>
    <done_when>Per-arm unsupported shares are in the doc; full pytest exit 0; ruff clean.</done_when>
  </task>
</tasks>

<rules>
- MUST follow every rule in docs/prompts/README.md.
- MUST NOT run any model, vision, embedding or paid call. Stub claude_text in tests.
- MUST print aggregates only: record text is personal data.
- MUST NOT write to data/ or output/.
- MUST NOT edit search.py, api/deps.py or api/routes/*: other agents own them in this wave.
- MUST report the metric beside volume, never alone: crude overlap penalises good paraphrase.
</rules>

<output_format>
Report under 40 lines: the test names and results, the per-arm unsupported-share table, the threshold and how you chose it, files changed, the final pytest and ruff lines, and the branch's commit list.
</output_format>

Think in <thinking> tags before each task. Then do the task.
```
