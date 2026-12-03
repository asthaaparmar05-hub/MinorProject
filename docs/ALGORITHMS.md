# How NoCapSkills works: algorithms and formulas

Everything here is deterministic: the same input always gives the same output.
The code for each section is in `backend/src/services/`. Every rule here is covered by a unit test in `backend/test/`.

---

## 1. Skill extraction (`skillExtraction.service.js`)

Input: resume text. Output: a list of candidate skills, each with evidence.

1. **Dictionary.** Every skill in `prisma/data/skills.js` contributes terms:
   - its canonical name (unless `nameMatch: 'none'`, e.g. "Go", which is too common a word)
   - **aliases**: true synonyms (JS = JavaScript), detected at confidence **0.9**
   - **related terms**: evidence only ("hypothesis testing" suggests Statistics), confidence **0.6**
   - one- or two-letter case-sensitive names (C, R), confidence **0.6**, and only in list context
     ("Languages: C, C++" or "Python and R"), so "Rahul R." and "R&D" are ignored.
2. **Normalisation of text and terms** (`utils/text.js`): lower-case, unicode dashes unified,
   hyphen or underscore between letters becomes a space (`scikit-learn` → `scikit learn`).
   The same function is used for both sides, so they always line up.
3. **Skill-aware word boundaries.** A term must not be glued to letters, digits, `+`, `#`, `_` or `&`,
   and dot-joined words don't count: "js" in `node.js`, "py" in `app.py`, "ml" in `HTML` and "SQL" in `MySQL` are not matches.
4. **Longest match wins.** Overlapping matches keep the longest ("Java Script" → JavaScript, not Java).
5. **One detection per skill.** Repeats raise the occurrence count (+0.05 confidence, capped at 0.95).
6. **Implied skills.** A specific skill suggests a general one at confidence **0.5**, following chains
   (Next.js → React → JavaScript; MySQL → SQL).

The result is **evidence that a skill is mentioned, not proof of proficiency**. Every detection is stored
as `PENDING` until the student confirms it and sets a level.

## 2. Normalisation (`skillNormalization.service.js`)

`resolveSkill(term)` normalises the term (as above) and looks it up among canonical names and **aliases only**.
Related terms are never used here, so "hypothesis testing" returns `null` rather than being silently mapped.

| Input | Result |
|---|---|
| JS, Java Script, Javascript | JavaScript |
| ReactJS | React |
| ML / NLP / Py | Machine Learning / Natural Language Processing / Python |
| My SQL | MySQL |
| blockchain, hypothesis testing | `null` (unknown, or evidence only) |

The seed rejects any alias that would map to two different skills.

## 3. Skill-gap analysis and role fit (`gapAnalysis.service.js`)

For each requirement *i* of a role:

- `r_i` = required level (1 Basic, 2 Intermediate, 3 Strong)
- `s_i` = the student's **confirmed** level (0–3). Unconfirmed detections and unknown skills count as 0, but are labelled differently.
- `w_i` = weight: High 3, Medium 2, Low 1
- `gap_i = max(0, r_i − s_i)`. Interpretation: 0 = met, 1 = improvement needed, 2 or more = high-priority gap.

**Role fit (formula version `requirement-capped-v1`):**

```text
Role fit (%) = Σ w_i · min(s_i, r_i)  /  Σ w_i · r_i  × 100
```

**Proficiency index (the synopsis formula, shown for transparency):**

```text
Proficiency index (%) = Σ w_i · s_i  /  (3 · Σ w_i)  × 100
```

Why the main score caps at the required level: fit should measure how much of the role's requirement is
covered. With the synopsis formula, a student who meets every requirement of a role whose requirements are
Basic or Intermediate scores below 100%, which contradicts "no gaps". With the cap, meeting every requirement
gives exactly 100%, and being Strong in one skill cannot hide a missing skill elsewhere.

**Alternative groups** ("Java, C++, Python or C#") count as **one** requirement, using the student's best option.

### Worked example (also a unit test)

Role requirements: Python High/Strong, SQL High/Intermediate, Statistics Medium/Intermediate, Deep Learning Low/Basic.
Student: Python 3, SQL 3, Statistics 1, Deep Learning not in profile.

| Skill | w | r | s | min(s,r) | w·min | w·r | gap | status |
|---|---|---|---|---|---|---|---|---|
| Python | 3 | 3 | 3 | 3 | 9 | 9 | 0 | met |
| SQL | 3 | 2 | 3 | 2 | 6 | 6 | 0 | met |
| Statistics | 2 | 2 | 1 | 1 | 2 | 4 | 1 | improvement needed |
| Deep Learning | 1 | 1 | 0 | 0 | 0 | 1 | 1 | missing |
| **Total** | | | | | **17** | **20** | | |

Role fit = 17 / 20 = **85%**. Proficiency index = (9 + 9 + 2 + 0) / (3 × 9) = 20/27 = **74.1%**.

### Career matching

Every role is evaluated the same way and ranked by fit score. Ties go to the higher proficiency index, then to the
role name alphabetically. **Preferences never change a score**; preferred roles are only flagged.
Each role's explanation lists matched, partial and missing skills, the single biggest-impact gap (largest w × gap),
and any detected-but-unconfirmed skills.

Every analysis is saved as an immutable snapshot (scores, per-skill rows and skill and role names copied),
so history stays meaningful even when the role data is edited later.

## 4. Roadmap ordering (`roadmapPlanner.service.js`)

1. Only requirements with gap > 0 become tasks.
2. `priorityScore = w × gap`. Sort by priorityScore, then weight, then gap, then skill name.
3. **Prerequisites first:** if a task's prerequisite skill (from `skills.js`) is also a task, the prerequisite is
   scheduled first, even with a lower score (Machine Learning before Deep Learning). Among tasks that are ready,
   the highest priority goes next.
4. Each task gets:
   - a title (`Learn X (reach Intermediate)` or `Strengthen X: Basic -> Strong`)
   - the skill's curated learning focus
   - the first curated resource for the skill (no generated URLs)
   - a suggested project
   - a "why here" reason showing its score

## 5. Project recommendations (`projectRecommendation.service.js`)

- `gapScore(skill) = w × gap` for each gap of the target role.
- `projectScore = Σ gapScore` over the gap skills the project develops. Projects that develop no gap skill are not recommended.
- If the student's average level across the role is below Basic, **Advanced** projects are excluded.
- Order: score, then easier first, then title. The top 4 are saved with the roadmap.

## 6. Evaluation (`npm run eval:extraction`)

The script computes precision, recall and F1 on `test/fixtures/labelled-resumes.json`. Current result: P 100%, R 94.4%, F1 97.1%
on 12 samples. The set was written alongside the catalogue, so treat this as an upper bound. See the README for how to build a fair test set.
