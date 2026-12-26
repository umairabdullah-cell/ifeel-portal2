/* iFeel portal core. Shared by every module page.
 * Modules contain only their own screens; this makes lookups of screens that are not on the page harmless. */
(function () {
  const real = document.getElementById.bind(document), absent = new Map();
  document.getElementById = function (id) {
    const el = real(id); if (el) return el;
    if (!absent.has(id)) absent.set(id, document.createElement("select"));   // detached stand-in, never shown
    return absent.get(id);
  };
})();
    /**
     * ============================================================================
     * iFEEL FOUNDATION · TEACHER CLASSROOM OBSERVATION & TRAINING SYSTEM
     * Approved 8-Domain, 37-Action Chronological Rubric + Full 108-Teacher Roster
     * ============================================================================
     */

    // 1. ALL 15 iFEEL CAMPUSES
    const IFEEL_CAMPUSES = [
      "D-14", "E-9", "E-16", "F-11", "F-12 Morning", "F-12 Evening",
      "G-6", "G-14", "I-8", "I-9", "Westridge", "Swan", "Tarnol",
      "Ghora Mast", "Dhallah"
    ];

    // 2. PROFICIENCY LEVELS & NUMERIC SCORING
    const RATING_OPTIONS = [
      { label: "Novice", short: "Novice (0)", score: 0, pillClass: "bg-rose-600 text-white border-rose-700" },
      { label: "Inadequate", short: "Inadequate (0)", score: 0, pillClass: "bg-orange-600 text-white border-orange-700" },
      { label: "Average (Beginner Proficiency)", short: "Average (1)", score: 1, pillClass: "bg-amber-600 text-white border-amber-700" },
      { label: "Good (Advanced Proficiency)", short: "Good (2)", score: 2, pillClass: "bg-emerald-600 text-white border-emerald-700" },
      { label: "Excellent (Exemplary)", short: "Excellent (3)", score: 3, pillClass: "bg-indigo-600 text-white border-indigo-700" },
      { label: "Not Observed", short: "N/O", score: null, pillClass: "bg-slate-600 text-white border-slate-700" }
    ];

    // Score as % of the 3-point maximum
    function scorePct(v) { return v === null || v === undefined ? null : Math.round(v / 3 * 100); }
    function fmtScore(v, empty) { return v === null || v === undefined ? (empty === undefined ? "—" : empty) : v.toFixed(2) + " (" + scorePct(v) + "%)"; }
    // Weighted actions: these count 2x in domain and overall averages.
    const ACTION_WEIGHTS = { 10: 2, 30: 2 };                    // Presentation and Teaching Ability, Classroom Management
    const MERGED_ACTIONS = { nums: [11, 13], weight: 2 };       // Clear and Structured Explanation + Breaking Down Complex Concepts: scored as ONE action (average of the two), 2x
    function actionWeightBadge(n) {
      const b = (t, tip) => `<span title="${tip}" class="ml-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold align-middle">${t}</span>`;
      if (ACTION_WEIGHTS[n]) return b("2× weight", "This action counts double in the averages");
      if (n === 11) return b("2× · merged with #13", "Scored together with Breaking Down Complex Concepts as one action (average of both), counted double");
      if (n === 13) return b("2× · merged with #11", "Scored together with Clear and Structured Explanation as one action (average of both), counted double");
      return "";
    }
    function getProficiencyLevel(score) {
      if (score === null || score === undefined || isNaN(score)) return "Unobserved";
      if (score < 0.5) return "Novice";
      if (score < 1.0) return "Inadequate";
      if (score < 1.5) return "Average (Beginner Proficiency)";
      if (score < 2.5) return "Good (Advanced Proficiency)";
      return "Excellent (Exemplary)";
    }

    function getProficiencyBadgeClass(level) {
      switch (level) {
        case "Excellent (Exemplary)":
          return "bg-indigo-50 text-indigo-700 border-indigo-200";
        case "Good (Advanced Proficiency)":
          return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Average (Beginner Proficiency)":
          return "bg-amber-50 text-amber-800 border-amber-200";
        case "Inadequate":
          return "bg-orange-50 text-orange-800 border-orange-200";
        case "Novice":
          return "bg-rose-50 text-rose-800 border-rose-200";
        default:
          return "bg-slate-100 text-slate-600 border-slate-200";
      }
    }

    function getTrainingBadgeClass(status) {
      switch (status) {
        case "Attending":
          return "bg-emerald-50 text-emerald-700 border-emerald-200";
        case "Completed":
          return "bg-indigo-50 text-indigo-700 border-indigo-200";
        case "Registered":
          return "bg-amber-50 text-amber-800 border-amber-200";
        case "Absent":
          return "bg-rose-50 text-rose-700 border-rose-200";
        default:
          return "bg-slate-100 text-slate-600 border-slate-200";
      }
    }

    // 3. EXACT APPROVED 8 DOMAINS & 37 TEACHER ACTIONS (CHRONOLOGICAL SEQUENCE 1 TO 37)
    const DOMAINS = [
      { code: "Domain A", name: "Domain A: Planning and Preparation", short: "A: Planning" },
      { code: "Domain B", name: "Domain B: Opening the Lesson", short: "B: Opening" },
      { code: "Domain C", name: "Domain C: Teaching and Explanation", short: "C: Explanation" },
      { code: "Domain D", name: "Domain D: Guided Practice (We Do)", short: "D: Guided (We Do)" },
      { code: "Domain E", name: "Domain E: Independent Practice (You Do)", short: "E: Independent (You Do)" },
      { code: "Domain F", name: "Domain F: Assessment and Evidence of Learning", short: "F: Assessment" },
      { code: "Domain G", name: "Domain G: Classroom Environment and Management", short: "G: Environment" },
      { code: "Domain H", name: "Domain H: Closing the Lesson", short: "H: Closing" }
    ];

    const TEACHER_ACTIONS = [
      // Domain A: Planning and Preparation (1-6)
      {
        num: 1,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Lesson Planning and Structure",
        descriptors: {
          "Novice": "No written or structured lesson plan is prepared or available for the lesson.",
          "Inadequate": "A brief or incomplete outline exists, but it lacks clear lesson stages, sequence, or alignment with the topic.",
          "Average (Beginner Proficiency)": "Lesson plan includes standard stages (Opening, Instruction, Guided Practice, Independent Practice, Closing) aligned with the topic.",
          "Good (Advanced Proficiency)": "Lesson plan is well-structured with clear, logically sequenced stages, scaffolded tasks, and realistic pacing aligned to the SLO.",
          "Excellent (Exemplary)": "Comprehensive, adaptable lesson plan with clearly sequenced stages, scaffolded and enriched activities, anticipated student misconceptions, and purposeful pacing."
        }
      },
      {
        num: 2,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Designing Assessments",
        descriptors: {
          "Novice": "No assessment, quiz, exit ticket, or planned check for learning is prepared.",
          "Inadequate": "Assessment items exist but are unclear, poorly structured, or unrelated to the lesson objective.",
          "Average (Beginner Proficiency)": "Teacher prepares a basic test, quiz, or exit task whose questions align with the lesson's SLO.",
          "Good (Advanced Proficiency)": "Assessment aligns directly with the SLO and includes a balanced mix of easy, medium, and challenging questions to measure student mastery.",
          "Excellent (Exemplary)": "SLO-aligned assessment includes well-proportioned difficulty levels, a clear marking scheme/criteria, and reveals individual student strengths and gaps to guide reteaching."
        }
      },
      {
        num: 3,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Alignment of SLOs with Learning Activities",
        descriptors: {
          "Novice": "Learning activities have no clear connection to any Student Learning Outcome (SLO).",
          "Inadequate": "Activities are loosely related to the topic but do not help students practice or achieve the stated SLO.",
          "Average (Beginner Proficiency)": "Most classroom activities match the stated SLO and give students basic practice on the target skill or concept.",
          "Good (Advanced Proficiency)": "Every lesson stage and student activity directly builds toward achieving the SLO with clear progression from introduction to mastery.",
          "Excellent (Exemplary)": "All explanations, examples, practice tasks, and assessments are tightly aligned to the SLO, enabling students to demonstrate deep mastery of the objective."
        }
      },
      {
        num: 4,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Differentiation and Planning for Mixed-Ability Learners",
        descriptors: {
          "Novice": "Lesson plan and tasks make no allowance for differing student readiness or learning needs; one rigid approach is used for all.",
          "Inadequate": "Teacher acknowledges mixed abilities informally but provides no planned scaffolds, supports, or extensions.",
          "Average (Beginner Proficiency)": "Lesson includes at least one basic scaffold or support (such as word banks, hints, or extra examples) for learners who need help.",
          "Good (Advanced Proficiency)": "Lesson intentionally plans tiered tasks, targeted scaffolds for struggling learners, and extension prompts for faster finishers.",
          "Excellent (Exemplary)": "Lesson seamlessly integrates differentiated entry points, multi-modal scaffolds, and higher-order extensions so every learner is appropriately supported and stretched."
        }
      },
      {
        num: 5,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Planning Questions and Checks for Understanding",
        descriptors: {
          "Novice": "No planned questions or checks for understanding are included in lesson preparation.",
          "Inadequate": "Only generic, closed recall questions (e.g., \"Do you understand?\") are noted without checking actual concept mastery.",
          "Average (Beginner Proficiency)": "Lesson plan includes basic content questions to check whether students grasp the main points during the lesson.",
          "Good (Advanced Proficiency)": "Lesson plan includes targeted, sequential CFU questions at key transition points to diagnose understanding before moving on.",
          "Excellent (Exemplary)": "Lesson plan scripts strategic, open and diagnostic CFU questions aligned to key concepts and common misconceptions, specifying how student responses will inform next steps."
        }
      },
      {
        num: 6,
        domainCode: "Domain A",
        domainName: "Domain A: Planning and Preparation",
        title: "Time Allocation Across Lesson Stages",
        descriptors: {
          "Novice": "No time allocation is planned; lesson stalls on one segment or runs out of time before core teaching or practice occurs.",
          "Inadequate": "Time estimates are unrealistic or ignored, leaving key stages (such as practice or closing) rushed or skipped.",
          "Average (Beginner Proficiency)": "Lesson plan allocates approximate minutes to major stages, and the teacher completes most planned stages within the period.",
          "Good (Advanced Proficiency)": "Realistic time allocations are planned and actively paced across opening, explanation, guided practice, independent work, and closing.",
          "Excellent (Exemplary)": "Pacing is crisp and responsive; teacher monitors time seamlessly across all stages, adjusting smoothly to student needs while protecting time for practice and closure."
        }
      },

      // Domain B: Opening the Lesson (7-9)
      {
        num: 7,
        domainCode: "Domain B",
        domainName: "Domain B: Opening the Lesson",
        title: "Opening and Attention-Grabbing Hook",
        descriptors: {
          "Novice": "Teacher starts teaching abruptly without greeting, settling the class, or engaging student attention.",
          "Inadequate": "Teacher attempts an opening remark or question, but it is disconnected from the lesson and fails to capture student interest.",
          "Average (Beginner Proficiency)": "Teacher settles the class and uses a brief question, story, or prompt that gains the attention of most students.",
          "Good (Advanced Proficiency)": "Teacher opens with a clear, engaging hook (puzzle, real-world scenario, visual, or short activity) that sparks curiosity across 75%+ of the class.",
          "Excellent (Exemplary)": "Teacher delivers a purposeful, memorable hook directly tied to the lesson concept that immediately engages 95%+ of students and builds excitement to learn."
        }
      },
      {
        num: 8,
        domainCode: "Domain B",
        domainName: "Domain B: Opening the Lesson",
        title: "Connecting to Prior Knowledge and Revisiting Previous Learning",
        descriptors: {
          "Novice": "Teacher makes no reference to previous lessons, prerequisite skills, or students' existing knowledge.",
          "Inadequate": "Teacher briefly mentions yesterday's topic without checking whether students remember or understand the prerequisite concepts.",
          "Average (Beginner Proficiency)": "Teacher asks a few review questions or summarizes the previous lesson to remind students of related concepts.",
          "Good (Advanced Proficiency)": "Teacher actively activates prior knowledge through structured recall or warm-up tasks and explicitly links it to today's new concept.",
          "Excellent (Exemplary)": "Teacher systematically diagnoses prerequisite understanding, bridges prior learning and everyday experiences to the new concept, and clears up lingering gaps before advancing."
        }
      },
      {
        num: 9,
        domainCode: "Domain B",
        domainName: "Domain B: Opening the Lesson",
        title: "Communicating the Learning Objective and Establishing Purpose",
        descriptors: {
          "Novice": "Teacher never states the lesson topic, learning objective, or why the lesson matters.",
          "Inadequate": "Teacher writes a topic title on the board without explaining what students will learn or why it is important.",
          "Average (Beginner Proficiency)": "Teacher states today's topic and learning objective in clear language at the start of the lesson.",
          "Good (Advanced Proficiency)": "Teacher clearly shares the SLO in student-friendly terms and explains its practical value and connection to broader learning goals.",
          "Excellent (Exemplary)": "Teacher communicates a crystal-clear, measurable SLO and real-world purpose, and students can explain in their own words what they are learning and why it matters."
        }
      },

      // Domain C: Teaching and Explanation (10-15)
      {
        num: 10,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Presentation and Teaching Ability",
        descriptors: {
          "Novice": "Delivery is disorganized, unclear, or inaccurate; teacher reads passively with flat tone and minimal student engagement.",
          "Inadequate": "Explanations contain gaps or confusing jumps; voice, pace, or body language leaves more than half the class disengaged.",
          "Average (Beginner Proficiency)": "Explanations are accurate and coherent; tone, pace, volume, and body language keep 50%–75% of students attentive.",
          "Good (Advanced Proficiency)": "Delivery is clear, energetic, and well-paced with strong emphasis on key points, keeping 75%–95% of the class actively attentive.",
          "Excellent (Exemplary)": "Masterful, dynamic delivery with purposeful tone, pace, and movement; key points are memorable and 95%+ of students remain deeply engaged throughout."
        }
      },
      {
        num: 11,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Clear and Structured Explanation",
        descriptors: {
          "Novice": "Explanations lack logical sequence, jump randomly between ideas, or leave students confused about the core concept.",
          "Inadequate": "Teacher explains steps or definitions in a wordy, unstructured manner without highlighting main takeaways.",
          "Average (Beginner Proficiency)": "Teacher presents information in a logical order using clear sentences and summarizes the main rule or definition.",
          "Good (Advanced Proficiency)": "Teacher organizes explanations into clear, numbered steps or logical chunks, emphasizing key terms and checking clarity along the way.",
          "Excellent (Exemplary)": "Explanations are crystal-clear, concise, and logically scaffolded; key takeaways are highlighted at each step so students can articulate the concept accurately."
        }
      },
      {
        num: 12,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Modelling and Demonstration (I Do)",
        descriptors: {
          "Novice": "Teacher assigns work or expects students to perform a skill without demonstrating how to do it first.",
          "Inadequate": "Teacher works through an example silently or too quickly without explaining the thinking process behind the steps.",
          "Average (Beginner Proficiency)": "Teacher demonstrates at least one worked example on the board while explaining the basic steps aloud.",
          "Good (Advanced Proficiency)": "Teacher models worked examples step-by-step using clear \"think-aloud\" reasoning, highlighting how to avoid common errors.",
          "Excellent (Exemplary)": "Teacher delivers explicit, crisp \"I Do\" modelling with transparent think-aloud strategies, visual cues, and a clear reference model students can consult during practice."
        }
      },
      {
        num: 13,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Breaking Down Complex Concepts",
        descriptors: {
          "Novice": "Teacher presents complex or abstract material all at once without simplifying or chunking it for students.",
          "Inadequate": "Teacher attempts to simplify a difficult idea, but the breakdown remains too abstract or skips critical intermediate steps.",
          "Average (Beginner Proficiency)": "Teacher divides the main topic into smaller parts and explains each part one at a time.",
          "Good (Advanced Proficiency)": "Teacher sequences complex concepts from simple to complex, using analogies, visuals, or micro-steps to build progressive understanding.",
          "Excellent (Exemplary)": "Teacher masterfully deconstructs complex ideas into intuitive, bite-sized steps with concrete scaffolds, verifying student mastery of each micro-step before combining them."
        }
      },
      {
        num: 14,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Use of Examples and Real-Life Connections",
        descriptors: {
          "Novice": "Teacher provides no examples or real-life applications; instruction stays purely abstract or textbook-bound.",
          "Inadequate": "Teacher gives only one textbook example that is unfamiliar or disconnected from students' daily lives.",
          "Average (Beginner Proficiency)": "Teacher provides relevant examples to illustrate the concept and mentions at least one everyday connection.",
          "Good (Advanced Proficiency)": "Teacher uses varied, culturally relevant examples and real-life scenarios that make the concept concrete and relatable for students.",
          "Excellent (Exemplary)": "Teacher weaves rich, relatable real-life examples and non-examples throughout the lesson, prompting students to generate their own real-world connections."
        }
      },
      {
        num: 15,
        domainCode: "Domain C",
        domainName: "Domain C: Teaching and Explanation",
        title: "Board Work and Visual Presentation",
        descriptors: {
          "Novice": "Board is unused, cluttered with unreadable handwriting, or completely disorganized.",
          "Inadequate": "Board work lacks structure, headings, or key terms, making it difficult for students to follow or copy accurately.",
          "Average (Beginner Proficiency)": "Handwriting is legible and the board shows the date, topic, and main notes or examples in an orderly way.",
          "Good (Advanced Proficiency)": "Board is cleanly divided into organized sections (SLO, key vocabulary, worked examples, diagrams) that visually support the lesson flow.",
          "Excellent (Exemplary)": "Board and visual aids are exceptionally clear, structured, and purposeful—using diagrams, color/underlining, and visual anchors that students actively use as learning references."
        }
      },

      // Domain D: Guided Practice (We Do) (16-22)
      {
        num: 16,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Guided Practice",
        descriptors: {
          "Novice": "Teacher skips guided practice entirely and moves straight from lecturing to independent work or homework.",
          "Inadequate": "Guided practice consists of the teacher solving problems alone while students passively copy answers.",
          "Average (Beginner Proficiency)": "Teacher leads the class through shared practice problems, inviting volunteers to contribute steps.",
          "Good (Advanced Proficiency)": "Teacher facilitates structured \"We Do\" practice where all students actively work through guided steps together with immediate feedback.",
          "Excellent (Exemplary)": "Highly interactive, scaffolded \"We Do\" practice engages every student in thinking, responding, and justifying steps before transitioning to independent work."
        }
      },
      {
        num: 17,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Giving Clear Instructions",
        descriptors: {
          "Novice": "Instructions are missing, mumbled, or so confusing that students do not know what task to start.",
          "Inadequate": "Teacher gives overly long or ambiguous directions, forcing repeated interruptions to re-explain what to do.",
          "Average (Beginner Proficiency)": "Teacher states clear step-by-step instructions so most students begin the practice task promptly.",
          "Good (Advanced Proficiency)": "Teacher gives concise, sequential instructions (what to do, how, and how long) and checks that students understand before starting.",
          "Excellent (Exemplary)": "Instructions are crisp, multi-modal (verbal + written on board), and verified via student check-backs, resulting in 95%+ immediate, accurate task initiation."
        }
      },
      {
        num: 18,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Gradually Releasing Responsibility",
        descriptors: {
          "Novice": "Teacher either retains total control (doing all the work) or abandons students immediately with no support.",
          "Inadequate": "Shift from teacher modelling to student work is abrupt, leaving many students stuck when support is removed.",
          "Average (Beginner Proficiency)": "Teacher moves from demonstrating an example to having students complete parts of the next example with teacher help.",
          "Good (Advanced Proficiency)": "Teacher systematically reduces scaffolding across successive examples—moving smoothly from full guidance to partial prompts to student ownership.",
          "Excellent (Exemplary)": "Seamless, deliberate release of responsibility (\"I Do → We Do → You Do Together → You Do Alone\") paced directly to real-time evidence of student readiness."
        }
      },
      {
        num: 19,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Providing Prompts and Hints",
        descriptors: {
          "Novice": "Teacher either ignores stuck students or immediately gives away the final answer without prompting student thinking.",
          "Inadequate": "Teacher repeats the same question louder or gives vague hints that do not help students figure out the next step.",
          "Average (Beginner Proficiency)": "Teacher offers helpful clues or reminds students of a rule when they hesitate during practice.",
          "Good (Advanced Proficiency)": "Teacher uses targeted, scaffolded prompts and guiding questions that nudge students to self-correct and arrive at the answer themselves.",
          "Excellent (Exemplary)": "Teacher calibrates hints to each student's exact sticking point—preserving cognitive struggle while empowering students to reason through to the solution independently."
        }
      },
      {
        num: 20,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Monitoring Student Responses During Practice",
        descriptors: {
          "Novice": "Teacher remains at the desk or front of the room during practice and does not inspect student work or responses.",
          "Inadequate": "Teacher glances briefly at a few front-row students but misses errors occurring across the rest of the class.",
          "Average (Beginner Proficiency)": "Teacher walks around the room during practice and checks answers of several students.",
          "Good (Advanced Proficiency)": "Teacher circulates systematically with a clear purpose, scanning work across all rows to gauge class-wide accuracy in real time.",
          "Excellent (Exemplary)": "Teacher actively tracks live student responses across the entire classroom, noting specific error patterns and using that data immediately to adjust instruction."
        }
      },
      {
        num: 21,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Addressing Misconceptions",
        descriptors: {
          "Novice": "Teacher ignores incorrect answers or tells students \"wrong\" without clarifying the underlying misunderstanding.",
          "Inadequate": "Teacher simply states the correct answer when an error occurs without diagnosing why the mistake happened.",
          "Average (Beginner Proficiency)": "Teacher corrects wrong answers and briefly re-explains the correct rule or step to the student or class.",
          "Good (Advanced Proficiency)": "Teacher identifies common errors during practice, explains why the misconception occurs, and guides students to fix it.",
          "Excellent (Exemplary)": "Teacher treats mistakes as learning opportunities—diagnosing root misconceptions, pausing to re-model with targeted examples, and verifying that students can apply the correction."
        }
      },
      {
        num: 22,
        domainCode: "Domain D",
        domainName: "Domain D: Guided Practice (We Do)",
        title: "Peer Learning and Collaboration",
        descriptors: {
          "Novice": "Students work in complete isolation throughout the lesson with zero opportunity for structured peer discussion.",
          "Inadequate": "Teacher tells students to \"work together\" without structure, resulting in off-task chatter or one student doing all the work.",
          "Average (Beginner Proficiency)": "Teacher organizes brief pair or group sharing (e.g., Think-Pair-Share) where students compare answers.",
          "Good (Advanced Proficiency)": "Teacher structures purposeful pair/group tasks with clear roles and prompts so students explain reasoning and help one another.",
          "Excellent (Exemplary)": "Collaborative peer learning is deeply embedded; students actively critique reasoning, coach peers respectfully, and co-construct accurate solutions on task."
        }
      },

      // Domain E: Independent Practice (You Do) (23-27)
      {
        num: 23,
        domainCode: "Domain E",
        domainName: "Domain E: Independent Practice (You Do)",
        title: "Independent Student Practice",
        descriptors: {
          "Novice": "No time is provided for students to practice the skill or apply the concept independently during class.",
          "Inadequate": "Independent practice is rushed in the final minute or consists of copying notes rather than applying the skill.",
          "Average (Beginner Proficiency)": "Teacher allocates dedicated time for students to complete individual practice exercises on their own.",
          "Good (Advanced Proficiency)": "Students engage in sustained, focused independent practice where they apply the lesson's skill without relying on teacher hand-holding.",
          "Excellent (Exemplary)": "Purposeful, well-paced independent practice allows every student to demonstrate individual mastery with high stamina, focus, and accountability."
        }
      },
      {
        num: 24,
        domainCode: "Domain E",
        domainName: "Domain E: Independent Practice (You Do)",
        title: "Tasks Aligned with the SLO",
        descriptors: {
          "Novice": "Independent tasks are busywork or unrelated to the lesson's Student Learning Outcome.",
          "Inadequate": "Practice tasks only partially reflect the SLO or are at the wrong difficulty level for what was taught.",
          "Average (Beginner Proficiency)": "Independent practice questions or exercises directly match the topic and basic skill stated in the SLO.",
          "Good (Advanced Proficiency)": "Independent tasks mirror the exact cognitive demand of the SLO and progress logically from foundational fluency to application.",
          "Excellent (Exemplary)": "Independent tasks are tightly aligned to the SLO and provide clear, authentic evidence of whether each student can independently achieve the target standard."
        }
      },
      {
        num: 25,
        domainCode: "Domain E",
        domainName: "Domain E: Independent Practice (You Do)",
        title: "Monitoring Student Work",
        descriptors: {
          "Novice": "Teacher sits at the desk, grades unrelated papers, or uses a phone while students do independent work.",
          "Inadequate": "Teacher walks around passively without reading student notebooks or giving actionable feedback.",
          "Average (Beginner Proficiency)": "Teacher circulates among desks, observes student progress, and marks or confirms completed work.",
          "Good (Advanced Proficiency)": "Teacher actively circulates with specific look-fors, giving concise, individualized feedback on student work in progress.",
          "Excellent (Exemplary)": "Teacher conducts systematic, rapid check-ins across all learners—recording mastery trends, giving crisp feedback, and ensuring high completion and quality."
        }
      },
      {
        num: 26,
        domainCode: "Domain E",
        domainName: "Domain E: Independent Practice (You Do)",
        title: "Supporting Struggling Students",
        descriptors: {
          "Novice": "Struggling students are ignored, left idle, or criticized when unable to complete independent tasks.",
          "Inadequate": "Teacher gives struggling students the answers directly rather than helping them build understanding.",
          "Average (Beginner Proficiency)": "Teacher notices students who are stuck and spends brief one-on-one time re-explaining the task.",
          "Good (Advanced Proficiency)": "Teacher proactively pulls a small group or provides targeted scaffolds (step checklists, worked models, sentence starters) so struggling learners succeed.",
          "Excellent (Exemplary)": "Teacher delivers responsive, respectful micro-interventions and scaffolded tools that enable struggling learners to overcome barriers and complete core SLO tasks with confidence."
        }
      },
      {
        num: 27,
        domainCode: "Domain E",
        domainName: "Domain E: Independent Practice (You Do)",
        title: "Challenging Advanced Learners",
        descriptors: {
          "Novice": "Advanced learners finish early and sit idle, disrupt the class, or are given repetitive busywork.",
          "Inadequate": "Teacher tells fast finishers to \"sit quietly\" or simply repeat more of the same easy problems.",
          "Average (Beginner Proficiency)": "Teacher provides extra practice questions for students who complete independent work early.",
          "Good (Advanced Proficiency)": "Teacher offers meaningful extension tasks or higher-order application problems that deepen thinking for fast finishers.",
          "Excellent (Exemplary)": "Teacher seamlessly challenges advanced learners with rich, open-ended extension prompts, peer-mentoring roles, or deeper analytical tasks tied to the SLO."
        }
      },

      // Domain F: Assessment and Evidence of Learning (28-29)
      {
        num: 28,
        domainCode: "Domain F",
        domainName: "Domain F: Assessment and Evidence of Learning",
        title: "Verbal Questions and Checks for Understanding (CFUs)",
        descriptors: {
          "Novice": "Teacher asks no questions during the lesson or lectures continuously without checking student comprehension.",
          "Inadequate": "Teacher asks only chorus/yes-no questions (\"Clear?\", \"Right?\") or calls exclusively on the same few volunteers.",
          "Average (Beginner Proficiency)": "Teacher asks several students content questions during the lesson to gauge general understanding.",
          "Good (Advanced Proficiency)": "Teacher uses varied CFU strategies (cold calling, think-pair-share, finger voting) across weak, average, and strong learners on key points.",
          "Excellent (Exemplary)": "Teacher systematically checks understanding of all learners at every critical juncture using high-order diagnostic questions and adjusts teaching based on responses."
        }
      },
      {
        num: 29,
        domainCode: "Domain F",
        domainName: "Domain F: Assessment and Evidence of Learning",
        title: "Checking Student Notebooks / Copies",
        descriptors: {
          "Novice": "Teacher never inspects student notebooks or written classwork during or after the lesson.",
          "Inadequate": "Teacher signs or ticks pages hastily without noticing incomplete work or conceptual errors.",
          "Average (Beginner Proficiency)": "Teacher checks student notebooks and points out errors or missing work.",
          "Good (Advanced Proficiency)": "Teacher regularly checks notebooks for completeness, accuracy, and neatness, providing clear written corrections or constructive feedback.",
          "Excellent (Exemplary)": "Teacher systematically reviews notebooks with actionable written feedback, follows up to ensure incomplete work is finished, and verifies students correct their mistakes."
        }
      },

      // Domain G: Classroom Environment and Management (30-35)
      {
        num: 30,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Classroom Management",
        descriptors: {
          "Novice": "Classroom is chaotic or off-task; teacher ignores disruptions or reacts with shouting or harshness.",
          "Inadequate": "Teacher struggles to maintain order, spending excessive instructional time repeatedly scolding or pleading for quiet.",
          "Average (Beginner Proficiency)": "Teacher states expectations clearly, addresses disruptions with consistent consequences, and restores order while preserving student dignity.",
          "Good (Advanced Proficiency)": "Teacher proactively prevents most off-task behavior, addresses rule breaks calmly and fairly, and maintains smooth focus across 85%+ of the lesson.",
          "Excellent (Exemplary)": "Classroom runs with calm, self-regulated discipline; teacher uses subtle, dignified redirection and maintains 95%+ on-task engagement throughout."
        }
      },
      {
        num: 31,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Establishing and Reinforcing Classroom Routines",
        descriptors: {
          "Novice": "No visible or practiced routines exist for transitions, materials, or participation, causing frequent wasted time.",
          "Inadequate": "Teacher gives lengthy, repetitive instructions for basic routines (opening books, forming groups) that students still struggle to follow.",
          "Average (Beginner Proficiency)": "Core classroom routines (entering, distributing materials, raising hands) are established and work with teacher reminders.",
          "Good (Advanced Proficiency)": "Transitions and classroom procedures are crisp and well-practiced; students follow them smoothly with minimal verbal cues from the teacher.",
          "Excellent (Exemplary)": "Routines and transitions operate like clockwork with student ownership, maximizing every minute of instructional time without lengthy reminders."
        }
      },
      {
        num: 32,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Positive Reinforcement",
        descriptors: {
          "Novice": "Teacher relies solely on criticism or negative warnings; student effort and positive behavior go unacknowledged.",
          "Inadequate": "Teacher offers rare, generic praise (\"good\") without specifying what the student did well.",
          "Average (Beginner Proficiency)": "Teacher regularly praises correct answers, good behavior, and completed effort using encouraging words or claps.",
          "Good (Advanced Proficiency)": "Teacher gives specific, behavior-focused praise (e.g., praising persistence, neatness, or clear reasoning) and uses zero-cost recognition systems effectively.",
          "Excellent (Exemplary)": "Teacher cultivates a culture of intrinsic motivation through frequent, specific positive reinforcement that celebrates effort, strategy, and peer support."
        }
      },
      {
        num: 33,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Equitable Attention and Participation",
        descriptors: {
          "Novice": "Teacher interacts almost exclusively with a tiny subset of vocal or front-row students, ignoring back rows and quieter learners.",
          "Inadequate": "Participation is heavily skewed by gender, seating location, or perceived ability with little effort to include quiet students.",
          "Average (Beginner Proficiency)": "Teacher calls on students from different parts of the classroom rather than only front-row volunteers.",
          "Good (Advanced Proficiency)": "Teacher intentionally distributes questions, feedback, and eye contact equitably across all rows, genders, and ability levels.",
          "Excellent (Exemplary)": "Every student in the room has an active voice; teacher uses inclusive participation structures ensuring 100% of learners engage and feel valued."
        }
      },
      {
        num: 34,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Safe and Respectful Learning Environment",
        descriptors: {
          "Novice": "Classroom atmosphere feels tense or intimidating; ridicule, harsh tone, or peer mockery is tolerated.",
          "Inadequate": "Teacher occasionally uses impatient or dismissive language when students make mistakes, discouraging risk-taking.",
          "Average (Beginner Proficiency)": "Teacher speaks politely and respectfully to students and prevents teasing or disrespect among classmates.",
          "Good (Advanced Proficiency)": "Teacher models warmth, patience, and active listening, creating an emotionally safe space where students ask questions freely.",
          "Excellent (Exemplary)": "Deep mutual respect defines the room; mistakes are normalized with \"not yet\" encouragement, and students treat both teacher and peers with genuine kindness."
        }
      },
      {
        num: 35,
        domainCode: "Domain G",
        domainName: "Domain G: Classroom Environment and Management",
        title: "Joy and Positive Energy in the Classroom",
        descriptors: {
          "Novice": "Classroom mood is dull, monotonous, or overly rigid; students appear bored or disengaged.",
          "Inadequate": "Teacher shows little enthusiasm for the subject, resulting in low energy and passive compliance.",
          "Average (Beginner Proficiency)": "Teacher maintains a pleasant, approachable demeanor and 50%–75% of students participate willingly.",
          "Good (Advanced Proficiency)": "Teacher brings warmth, enthusiasm, and engaging moments (quick energizers, celebration claps, humor) so 75%–95% of students enjoy learning.",
          "Excellent (Exemplary)": "Infectious enthusiasm and purposeful joyful learning elements infuse the entire lesson; 95%+ of students participate with genuine excitement and celebrate peer success."
        }
      },

      // Domain H: Closing the Lesson (36-37)
      {
        num: 36,
        domainCode: "Domain H",
        domainName: "Domain H: Closing the Lesson",
        title: "Closing the Lesson",
        descriptors: {
          "Novice": "Lesson ends abruptly when the bell rings with no summary, wrap-up, or check on what was learned.",
          "Inadequate": "Teacher rushes out a quick \"That's all for today\" or assigns homework without reviewing the lesson's main takeaway.",
          "Average (Beginner Proficiency)": "Teacher wraps up the lesson by briefly summarizing the key points covered and assigning relevant homework or follow-up.",
          "Good (Advanced Proficiency)": "Teacher conducts a structured closing where students summarize the key concept or complete a quick exit check aligned to the SLO.",
          "Excellent (Exemplary)": "Teacher leads a purposeful, student-driven closing—students articulate the core takeaway in their own words, complete an exit check, and see how today connects to the next lesson."
        }
      },
      {
        num: 37,
        domainCode: "Domain H",
        domainName: "Domain H: Closing the Lesson",
        title: "Celebrating Student Progress",
        descriptors: {
          "Novice": "Student achievements, growth, and effort during the lesson go completely unrecognized at lesson end.",
          "Inadequate": "Teacher makes a passing remark about finishing the chapter without acknowledging student learning or progress.",
          "Average (Beginner Proficiency)": "Teacher acknowledges the class's effort and praises students who participated well or completed their tasks.",
          "Good (Advanced Proficiency)": "Teacher highlights specific examples of student growth, persistence, and strong work observed during the lesson.",
          "Excellent (Exemplary)": "Teacher meaningfully celebrates collective and individual progress toward the SLO, building pride, confidence, and a growth mindset across the whole class."
        }
      }
    ];

    // 4. FULL 108-TEACHER ROSTER ACROSS ALL 15 iFEEL CAMPUSES
    const RAW_CAMPUS_ROSTER = {
      "D-14": [
        "Rahila Khanam", "Sana Noor", "Shaheen Akhtar", "Shahneela Hafeez", "Shomaila Matloob",
        "Siraj Bibi", "Sumaira Bibi", "Suniya Aurangzaib", "Syeda Nabeela Bibi", "Maryam"
      ],
      "E-9": [
        "Sumaira Naz", "Wajiha Fida"
      ],
      "E-16": [
        "Irum Mukhtar", "Sobia Bibi"
      ],
      "F-11": [
        "Azra Daniel", "Gul Naz", "Aqsa Iqbal", "Nabiha Samad", "Sadia Gul", "Shahnaz Shahid"
      ],
      "F-12 Morning": [
        "Iqra Malik Aman", "Nadia Naz Satti", "Noreen Fatima", "Sidra tul Ain", "Sitara Naz Satti", "Taiba Waheed"
      ],
      "F-12 Evening": [
        "Sadia Gul (SAPP)", "Shabana Bibi (SAPP)", "Sitara Naz (SAPP)", "Taiba Waheed (SAPP)"
      ],
      "G-6": [
        "Mehroyan", "Noreen Naz Abbasi"
      ],
      "G-14": [
        "Anisa Bibi", "Asma Khan", "Bushra Wazeer", "Momna", "Saba Mukhtar",
        "Saira Wajid", "Sehrish", "Sumaira Ibrahim", "Naseeba", "Wajiha"
      ],
      "I-8": [
        "Amna Rafi", "Ayesha Bashir", "Firdous", "Nimra Ayaz", "Rafique Maan", "Salma Batool", "Shumaila Naz"
      ],
      "I-9": [
        "Asma Afzal", "Rubina Mehboob", "Safeena Bibi", "Shahla Shahid", "Shehla Perveen"
      ],
      "Westridge": [
        "Khair Un Nisa", "Khalida Zaheen", "Nida Kalssom", "Nimra Ayaz", "Amina Romeela",
        "Aneela Habib", "Mahwish Batool", "Mobeena Noor", "Ujala", "Shehla Ameer"
      ],
      "Swan": [
        "Haseeba Afzal", "Kainat", "Mehwish Kiani", "Saima Bibi", "Sobia Tayyab", "Salma Wadood", "Mahnoor Saif"
      ],
      "Tarnol": [
        "Nadeema Nisar", "Tanzeela", "Shazia", "Chand Bibi", "Iqra", "Sobia"
      ],
      "Ghora Mast": [
        "Amina Romeela", "Aneela Habib", "Mahwish Batool", "Mobeena Noor", "Nageen Masood",
        "Nasira Shaheen", "Nitasha Noreen", "Sadaf Malik", "Samina Fouzia", "Saniya Batool",
        "Shabeena Zareen (Coordinator)", "Shazia Parveen", "Syeda Atiya Gillani", "Syeda Mariyam Bukhari", "Taskeen Bibi"
      ],
      "Dhallah": [
        "Amina Bibi (Librarian)", "Amna Bibi", "Bibi Saima Gohar", "Farah Qadeer", "Fozia un Nisa",
        "Hajra Bibi", "Haleema Sadia", "Iqra Bibi (Dhalla)", "Iqra Niaz", "Nazia Kousar",
        "Saba Bibi", "Saba Sajid", "Sajida Bibi", "Sumbal Manzoor", "Tania Nosheen", "Tayyaba Bibi"
      ]
    };

    // 5. SCORING & ANALYTICS ENGINE (37 ACTIONS ACROSS DOMAINS A–H)
    function computeObservationMetrics(ratingsObj) {
      const domainBuckets = {};
      DOMAINS.forEach(d => domainBuckets[d.code] = []);

      const ratedItems = [];
      const units = [], mergedScores = [];
      let noCount = 0;

      TEACHER_ACTIONS.forEach(action => {
        const entry = ratingsObj ? ratingsObj[action.num] : null;
        const ratingLabel = entry ? entry.rating : "Not Observed";
        const opt = RATING_OPTIONS.find(o => o.label === ratingLabel);
        const numericScore = opt ? opt.score : null;

        if (numericScore === null) {
          noCount++;
        } else {
          if (MERGED_ACTIONS.nums.indexOf(action.num) >= 0) mergedScores.push({ domainCode: action.domainCode, score: numericScore });
          else units.push({ domainCode: action.domainCode, score: numericScore, w: ACTION_WEIGHTS[action.num] || 1 });
          ratedItems.push({
            num: action.num,
            domainCode: action.domainCode,
            domainName: action.domainName,
            title: action.title,
            rating: ratingLabel,
            score: numericScore
          });
        }
      });

      if (mergedScores.length) units.push({ domainCode: mergedScores[0].domainCode, score: mergedScores.reduce((a, b) => a + b.score, 0) / mergedScores.length, w: MERGED_ACTIONS.weight });
      const wmean = arr => { const w = arr.reduce((a, b) => a + b.w, 0); return w ? arr.reduce((a, b) => a + b.score * b.w, 0) / w : null; };

      const domainAverages = {};
      DOMAINS.forEach(d => {
        domainAverages[d.code] = wmean(units.filter(u => u.domainCode === d.code));
      });

      const overallAvg = wmean(units);
      const proficiencyLevel = getProficiencyLevel(overallAvg);

      let highestAction = null;
      let lowestAction = null;
      if (ratedItems.length > 0) {
        const desc = [...ratedItems].sort((a, b) => b.score - a.score);
        const asc = [...ratedItems].sort((a, b) => a.score - b.score);
        highestAction = desc[0];
        lowestAction = asc[0];
      }

      return {
        domainAverages,
        overallAvg,
        proficiencyLevel,
        ratedCount: ratedItems.length,
        noCount,
        highestAction,
        lowestAction,
        ratedItems
      };
    }

    // 6. PRE-LOADED REALISTIC SAMPLE DATA FOR 108 TEACHERS + MULTI-OBSERVATION RECORDS
    const STORAGE_KEY = "ifeel_observation_37actions_v4";

    function generateRealisticRatings(baseProfile) {
      // baseProfile: 'developing' (avg ~1.2), 'proficient' (avg ~2.0), 'exemplary' (avg ~2.6)
      const ratings = {};
      const mapByProfile = {
        developing: [
          "Average (Beginner Proficiency)", "Inadequate", "Average (Beginner Proficiency)", "Inadequate", "Inadequate", "Average (Beginner Proficiency)",
          "Average (Beginner Proficiency)", "Average (Beginner Proficiency)", "Average (Beginner Proficiency)",
          "Good (Advanced Proficiency)", "Average (Beginner Proficiency)", "Average (Beginner Proficiency)", "Inadequate", "Average (Beginner Proficiency)", "Average (Beginner Proficiency)",
          "Average (Beginner Proficiency)", "Average (Beginner Proficiency)", "Inadequate", "Average (Beginner Proficiency)", "Inadequate", "Inadequate", "Novice",
          "Average (Beginner Proficiency)", "Average (Beginner Proficiency)", "Inadequate", "Inadequate", "Novice",
          "Inadequate", "Average (Beginner Proficiency)",
          "Average (Beginner Proficiency)", "Inadequate", "Average (Beginner Proficiency)", "Inadequate", "Good (Advanced Proficiency)", "Average (Beginner Proficiency)",
          "Inadequate", "Average (Beginner Proficiency)"
        ],
        proficient: [
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Average (Beginner Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Average (Beginner Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Average (Beginner Proficiency)", "Average (Beginner Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Average (Beginner Proficiency)", "Average (Beginner Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Good (Advanced Proficiency)",
          "Good (Advanced Proficiency)", "Good (Advanced Proficiency)"
        ],
        exemplary: [
          "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Excellent (Exemplary)",
          "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Excellent (Exemplary)",
          "Excellent (Exemplary)", "Excellent (Exemplary)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Good (Advanced Proficiency)",
          "Excellent (Exemplary)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Excellent (Exemplary)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)", "Good (Advanced Proficiency)",
          "Excellent (Exemplary)", "Good (Advanced Proficiency)",
          "Excellent (Exemplary)", "Excellent (Exemplary)", "Excellent (Exemplary)", "Good (Advanced Proficiency)", "Excellent (Exemplary)", "Excellent (Exemplary)",
          "Good (Advanced Proficiency)", "Excellent (Exemplary)"
        ]
      };

      const arr = mapByProfile[baseProfile] || mapByProfile.proficient;
      TEACHER_ACTIONS.forEach((act, idx) => {
        const rating = arr[idx] || "Not Observed";
        ratings[act.num] = {
          rating,
          evidence: `Observed ${act.title.toLowerCase()} during lesson execution.`,
          examples: rating === "Excellent (Exemplary)" || rating === "Good (Advanced Proficiency)"
            ? "Clear student engagement and structured teacher delivery observed."
            : "Opportunity to strengthen consistency across all rows."
        };
      });
      return ratings;
    }

    function createInitialDatasetRaw() {
      const workshops = [
        {
          id: "WS-01",
          title: "Lesson Execution Steps & Classroom Management",
          dates: "Dec 22–23, 2026",
          facilitator: "Tariq Mahmood",
          domainFocus: "Domain C, D & G"
        },
        {
          id: "WS-02",
          title: "Effective Checks for Understanding (CFUs) & Guided Practice",
          dates: "Jan 06–07, 2027",
          facilitator: "Dr. Nadia Qureshi",
          domainFocus: "Domain D & F"
        },
        {
          id: "WS-03",
          title: "SLO Alignment & Assessment Design",
          dates: "Jan 18–19, 2027",
          facilitator: "Saima Raza",
          domainFocus: "Domain A & E"
        }
      ];

      const sampleSeedConfig = {
        "Sumaira Naz|E-9": {
          subject: "English Language", grade: "Grade 4 - 5", coach: "Tariq Mahmood",
          workshopId: "WS-02", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-09-16", type: "Baseline", topic: "Parts of Speech & Descriptive Adjectives", profile: "developing" },
            { obsId: "OBS-02", date: "2026-10-27", type: "Regular", topic: "Reading Comprehension & Inference", profile: "proficient" },
            { obsId: "OBS-03", date: "2026-12-04", type: "Mid-term review", topic: "Structured Paragraph Writing", profile: "exemplary" }
          ],
          plans: [
            { id: "CP-101", actionNum: 28, steps: "Use cold-calling and finger-voting CFUs at every lesson transition.", dueDate: "2026-11-15", status: "Completed" }
          ]
        },
        "Shaheen Akhtar|D-14": {
          subject: "Mathematics", grade: "Grade 5", coach: "Tariq Mahmood",
          workshopId: "WS-01", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-09-20", type: "Baseline", topic: "Fractions & Equivalent Ratios", profile: "developing" },
            { obsId: "OBS-02", date: "2026-11-12", type: "Follow-up", topic: "Adding Unlike Fractions", profile: "proficient" }
          ],
          plans: [
            { id: "CP-102", actionNum: 18, steps: "Model 'I Do' worked example with think-aloud before moving to 'We Do' guided practice.", dueDate: "2026-12-01", status: "In Progress" }
          ]
        },
        "Azra Daniel|F-11": {
          subject: "General Science", grade: "Grade 6 - 7", coach: "Saima Raza",
          workshopId: "WS-03", trainingStatus: "Completed",
          obs: [
            { obsId: "OBS-01", date: "2026-09-14", type: "Baseline", topic: "Plant & Animal Cell Structure", profile: "proficient" },
            { obsId: "OBS-02", date: "2026-11-28", type: "Regular", topic: "States of Matter & Heat Transfer", profile: "exemplary" }
          ],
          plans: []
        },
        "Noreen Fatima|F-12 Morning": {
          subject: "Urdu & Islamiat", grade: "Grade 3 - 4", coach: "Tariq Mahmood",
          workshopId: "WS-01", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-10-02", type: "Baseline", topic: "Tafheem & Summary Writing", profile: "developing" },
            { obsId: "OBS-02", date: "2026-11-22", type: "Regular", topic: "Grammar & Sentence Construction", profile: "proficient" }
          ],
          plans: []
        },
        "Asma Afzal|I-9": {
          subject: "Mathematics", grade: "Grade 4", coach: "Hassan Javed",
          workshopId: "WS-02", trainingStatus: "Registered",
          obs: [
            { obsId: "OBS-01", date: "2026-10-08", type: "Baseline", topic: "Long Division with Remainders", profile: "developing" }
          ],
          plans: [
            { id: "CP-103", actionNum: 21, steps: "Diagnose common division errors during guided practice before independent work.", dueDate: "2026-11-25", status: "In Progress" }
          ]
        },
        "Khair Un Nisa|Westridge": {
          subject: "Social Studies", grade: "Grade 6 - 8", coach: "Saima Raza",
          workshopId: "WS-03", trainingStatus: "Completed",
          obs: [
            { obsId: "OBS-01", date: "2026-09-22", type: "Baseline", topic: "Geography & Climate Regions", profile: "proficient" },
            { obsId: "OBS-02", date: "2026-11-30", type: "Mid-term review", topic: "Natural Resources & Sustainability", profile: "exemplary" }
          ],
          plans: []
        },
        "Haseeba Afzal|Swan": {
          subject: "English", grade: "Grade 2 - 3", coach: "Hassan Javed",
          workshopId: "WS-01", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-10-12", type: "Baseline", topic: "Phonics & Sight Word Fluency", profile: "developing" },
            { obsId: "OBS-02", date: "2026-12-02", type: "Follow-up", topic: "Story Sequencing & Comprehension", profile: "proficient" }
          ],
          plans: []
        },
        "Tanzeela|Tarnol": {
          subject: "Mathematics", grade: "Grade 3", coach: "Hassan Javed",
          workshopId: "WS-01", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-10-15", type: "Baseline", topic: "Multiplication Tables & Arrays", profile: "developing" }
          ],
          plans: []
        },
        "Nageen Masood|Ghora Mast": {
          subject: "General Science", grade: "Grade 5 - 6", coach: "Saima Raza",
          workshopId: "WS-02", trainingStatus: "Registered",
          obs: [
            { obsId: "OBS-01", date: "2026-09-28", type: "Baseline", topic: "Force, Motion & Simple Machines", profile: "proficient" },
            { obsId: "OBS-02", date: "2026-11-26", type: "Regular", topic: "Light Reflection & Refraction", profile: "exemplary" }
          ],
          plans: []
        },
        "Farah Qadeer|Dhallah": {
          subject: "English & Social Studies", grade: "Grade 4 - 5", coach: "Tariq Mahmood",
          workshopId: "WS-03", trainingStatus: "Attending",
          obs: [
            { obsId: "OBS-01", date: "2026-10-05", type: "Baseline", topic: "Active & Passive Voice Basics", profile: "developing" },
            { obsId: "OBS-02", date: "2026-12-01", type: "Regular", topic: "Letter Writing & Structure", profile: "proficient" }
          ],
          plans: []
        }
      };

      const defaultSubjects = ["Mathematics", "English", "General Science", "Urdu", "Social Studies"];
      const defaultGrades = ["Grade 1 - 2", "Grade 3 - 4", "Grade 4 - 5", "Grade 6 - 7", "Grade 7 - 8"];
      const defaultCoaches = ["Tariq Mahmood", "Saima Raza", "Hassan Javed"];

      const teachers = [];
      let counter = 1001;

      Object.entries(RAW_CAMPUS_ROSTER).forEach(([campus, names]) => {
        names.forEach((rawName, idx) => {
          const id = `TCH-${counter++}`;
          const seedKey = `${rawName}|${campus}`;
          const seed = sampleSeedConfig[seedKey];

          const isCoordinator = rawName.includes("(Coordinator)");
          const isLibrarian = rawName.includes("(Librarian)");
          const isSapp = rawName.includes("(SAPP)");

          const roleNote = isCoordinator ? "Campus Coordinator" :
                           isLibrarian ? "School Librarian" :
                           isSapp ? "SAPP Evening Program" : "Classroom Teacher";

          const subject = seed ? seed.subject : (isLibrarian ? "Library & Reading" : defaultSubjects[(counter + idx) % defaultSubjects.length]);
          const grade = seed ? seed.grade : defaultGrades[(counter + idx) % defaultGrades.length];
          const coach = seed ? seed.coach : defaultCoaches[counter % defaultCoaches.length];

          const observations = seed
            ? seed.obs.map(o => ({
                obsId: o.obsId,
                date: o.date,
                type: o.type,
                coach,
                duration: 40,
                subject,
                gradeSection: grade,
                topic: o.topic,
                strengths: "Clear classroom rapport, organized board work, and steady student engagement.",
                improvements: "Deepen diagnostic checks for understanding across back rows and sharpen lesson closure.",
                comments: "Observation logged and reviewed with teacher during post-lesson debrief.",
                ratings: generateRealisticRatings(o.profile)
              }))
            : [];

          teachers.push({
            id,
            name: rawName,
            campus,
            roleNote,
            subject,
            grade,
            coach,
            joiningDate: "2026-08-15",
            academicYear: "2026",
            workshopId: seed ? seed.workshopId : "",
            trainingStatus: seed ? seed.trainingStatus : "Not Enrolled",
            observations,
            coachingPlans: seed ? seed.plans : []
          });
        });
      });

      return { teachers, workshops };
    }

    // 7. APPLICATION STATE & LOCALSTORAGE
    let appState = {
      teachers: [],
      workshops: [],
      attendance: {},
      dayFlags: {},
      coaches: ["Umair Abdullah"],
      selectedTeacherId: null,
      editingObsIndex: null,
      draftRatings: {},
      selectedDrilldownCampus: "D-14"
    };

    let charts = {};

    function safeGetStorage(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    }

    function safeSetStorage(key, val) {
      try {
        window.localStorage.setItem(key, val);
      } catch (e) {
        // Fallback silently when embedded in restricted cross-origin iframes
      }
    }

    // ---- Dhallah baseline import (OBS-01 from coach sheets) ----
  const BASELINE_IMPORT = [{"file":"Amina_Is.xlsx","name":"Amina Bibi (Librarian)","subject":"Islamiyat","grade":"5","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Tauheed ka ta'aruf","strengths":"Asking questions abruptly_Tone, Pitch, body language is good.","improvements":"CFUs needs to be more individual.","comments":"Imported from baseline sheet Amina_Is.xlsx. Sheet overall: 1.57 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Routine of raising hands is developed | 2-E Practice: Average (1) – Repitition. Import assumptions: date not recorded, set to 2026-11-30.","r":{"10":["Good (Advanced Proficiency)","",""],"8":["Average (Beginner Proficiency)","Observed",""],"28":["Good (Advanced Proficiency)","","Asked (Individual CFUs needed)"],"30":["Good (Advanced Proficiency)","","no distruption Rules are showed in the classroom. Stundets are following it."],"7":["Good (Advanced Proficiency)","","Opened with questions, Mentioned prerequisites."]}},{"file":"Amna_Bibi_nursery.xlsx","name":"Amna Bibi","subject":"Maths","grade":" / Nursery","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":40,"topic":"Backwards counting","strengths":"Opened with prerequisites, and preocedure (Sab hand table per rkhen). Student can correct the teacher (Safe space). Uses stanzas to teach digits. Students started counting themselves. managed student who could'nt do it. Students have agency, when a student made a mistake he started over. Very good teacher voice (Stundets reciprocate the energy). Students have a lot of agency.","improvements":"lets explain the stanzas in urdu too. Lets ask students one by one. Students have not mastered backwards counting. Did not adress the student who told her that she didn’t understand. Revise when students are confused.","comments":"Imported from baseline sheet Amna_Bibi_nursery.xlsx. Sheet overall: 1.78 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Put your hands on the table. | 10-E Activity Based Teaching: Good (2) | 2-E Practice: Average (1) – Repitition. Import assumptions: date not recorded, set to 2026-11-30; observer not recorded, set to Umair. Observer comments: If we write the digits on the board it will be easy to explain the topic. This is the first time I am seeing a students telling a teacher mujhy smjh nhi ayi.","r":{"10":["Excellent (Exemplary)","Explanations are coherent, cohesive and correct, with special focus on the key points. Style of expression, tone, pace, volume and body language are such that almost the whole class (75%–95%) is attentive and interested. Follows the pace and content of the lesson plan and, as needed, makes changes to it so that the goals can be achieved better.",""],"8":["Good (Advanced Proficiency)","","Observed"],"28":["Good (Advanced Proficiency)","",""],"30":["Average (Beginner Proficiency)","",""],"29":["Good (Advanced Proficiency)","",""],"7":["Good (Advanced Proficiency)","","Opened with procedure, pre reqs and activities"]}},{"file":"Farah.xlsx","name":"Farah Qadeer","subject":"Maths","grade":"9th","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Arthematic mean","strengths":"clear explanations","improvements":"Lack of check for understading from the class. Some students are answering.Opening could get better","comments":"Imported from baseline sheet Farah.xlsx. Sheet overall: 0.88 (Inadequate) on the 19-action sheet rubric. Sheet-only ratings not scored here: 10-E Activity Based Teaching: Inadequate (0) | 2-E Practice: Average (1) – students didn’t get enough chances; Teacher spoke more.","r":{"1":["Average (Beginner Proficiency)","",""],"10":["Average (Beginner Proficiency)","90% engagement","Body langauge, sound, pitch"],"8":["Average (Beginner Proficiency)","","Obsrved, Teacher used CFUs"],"28":["Average (Beginner Proficiency)","","challenging, not assesing understanding"],"30":["Average (Beginner Proficiency)","No distruptions, hand raising routine is there","Reinforced rules once"],"7":["Average (Beginner Proficiency)","","Opened with conencting to prior knowledge through asking CFUs."]}},{"file":"Hajra_SST.xlsx","name":"Hajra Bibi","subject":"SST","grade":"6th","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Janoobi asia","strengths":"Activity happened,_Questions are critical in activity. Hand raising instruvtion happened.","improvements":"questions in activity are not assesing the whole class (Who will tell raise hands), Asking questions abruptly from students like rapid fire.","comments":"Imported from baseline sheet Hajra_SST.xlsx. Sheet overall: 1.44 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) | 10-E Activity Based Teaching: Average (1) – Basic Activity observed, Good practice | 2-E Practice: Average (1). Import assumptions: date 2926-11-30 corrected to 2026-11-30; observer not recorded, set to Umair. Observer comments: history should be like a story, need to find strategies to make it fun for students. Good amount of questions asked but no check for understanding. Rules are there, can get better","r":{"10":["Good (Advanced Proficiency)","Complete attention and engagement. (More fun).","Teacher voice, bbody movement helps"],"8":["Average (Beginner Proficiency)","","observed"],"28":["Average (Beginner Proficiency)","","Challeneging"],"30":["Good (Advanced Proficiency)","Rules and routines establshed.","stundets wait for their turns bvy raising their hands."],"29":["Good (Advanced Proficiency)","",""],"7":["Good (Advanced Proficiency)","Engagement,_CFUs","Opened with questions and connecting to prior knowledge"]}},{"file":"Halima_Sadia.xlsx","name":"Haleema Sadia","subject":"Urdu","grade":"3","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":40,"topic":"Alfaaz Ma'ani","strengths":"Students are raising hands. Vocabulary is being learnt (She can put each word in a sentence)","improvements":"one student did not answer she asked another student (We need to give more chances, she did tell her koi bat nhi). We need to challenge the students if we don’t they will have this established that uf we don’t answer we will be spared.","comments":"Imported from baseline sheet Halima_Sadia.xlsx. Sheet overall: 1.33 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) | 10-E Activity Based Teaching: Average (1) | 2-E Practice: Average (1) – Students are given some chance to reapeat amd practice.. Import assumptions: date not recorded, set to 2026-11-30; observer not recorded, set to Umair; type not recorded, set to Baseline. Observer comments: opened by showing a picture of Quad e azam. Asked questions about QA. students are sharing a list of words they find dificult in homework.","r":{"10":["Average (Beginner Proficiency)","75-90% participation","Tone, body language, pitch is good"],"8":["Average (Beginner Proficiency)","Observed",""],"28":["Good (Advanced Proficiency)","Asking different children questions and gauging their understanding. Asking questions that can, to some extent, give an idea of the children's understanding. Sometimes asking questions about the key points.",""],"30":["Excellent (Exemplary)","","Hand raising. No distruptions."],"29":["Average (Beginner Proficiency)","","No mistake identified"],"7":["Average (Beginner Proficiency)","","Pre requisites, questions"]}},{"file":"Iqra_bibi.xlsx","name":"Iqra Bibi (Dhalla)","subject":"Physics","grade":"8 / 8th","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Objectives of physics","strengths":"Hand raising is there, No distuptions. Asking the \"WHY?\" questions (Physics q zruri he?)","improvements":"TA- pace is fast, she have to relax and slowdown, Arhi hai sab ko smjh (yes ma'am), Rules are established","comments":"Imported from baseline sheet Iqra_bibi.xlsx. Sheet overall: 1.5 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Established | 10-E Activity Based Teaching: Inadequate (0) – Not Observed. Observer comments: More use of english is needed.","r":{"10":["Average (Beginner Proficiency)","(90% engagement observed)","Sound, Pitch and body lanaguage"],"8":["Good (Advanced Proficiency)","","Observed"],"28":["Good (Advanced Proficiency)","","Challenging CFUs, quantity, Rigorous"],"30":["Good (Advanced Proficiency)","No distrptions, hands raising",""],"29":["Good (Advanced Proficiency)","","Checked"],"7":["Good (Advanced Proficiency)","","Opened with questions, Real life examples. Wrote topic on the board. Said the topic out loud. Connected to prior knowledge"]}},{"file":"Iqra_niyaz.xlsx","name":"Iqra Niaz","subject":"CS","grade":"9th","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Data Collection and storage","strengths":"Opened with pre pre reqs. Routine and procedure can be observed. Students raised hands. Students ask questions. CFUs are asked after the INM.","improvements":"Are we sure every every student have mastered every concept.","comments":"Imported from baseline sheet Iqra_niyaz.xlsx. Sheet overall: 1.56 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – some procedure are there. Students raise hands to speak or ask questions | 10-E Activity Based Teaching: Average (1) – Got example from one students | 2-E Practice: Average (1) – enough chances were given. Import assumptions: date not recorded, set to 2026-11-30.","r":{"10":["Good (Advanced Proficiency)","90% engage","voice, Pitch good, Body language and tone needs work"],"8":["Good (Advanced Proficiency)","Observed","Refered to relevant pre requisites"],"28":["Average (Beginner Proficiency)","","Rigorous questions are being asked but need to understand the whole class"],"30":["Good (Advanced Proficiency)","","no distruptions and hands are being raised."],"29":["Good (Advanced Proficiency)","","checks"],"7":["Good (Advanced Proficiency)","","Opened with questions and prerequisites."]}},{"file":"Nazia.xlsx","name":"Nazia Kousar","subject":"SST","grade":"4","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Abaadi aur mardam shumari (Population and counting)","strengths":"Clear cognitive steps from families to population.","improvements":"No need to hurry (let them enjoy the activity)_ More CFUs needed. more participation is needed. 2 her locus of control is weak, two students on my left are talking to each other and laughing she needs to adress it.","comments":"Imported from baseline sheet Nazia.xlsx. Sheet overall: 1.22 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Opening, New materials, CFUs | 10-E Activity Based Teaching: Average (1) – Basic activity (Draw your family on the page) | 2-E Practice: Inadequate (0) – Studetns did not get enough chances to practice. Import assumptions: date not recorded, set to 2026-11-30.","r":{"10":["Average (Beginner Proficiency)","80% engagemnet","Tone body sound"],"8":["Good (Advanced Proficiency)","Observed",""],"28":["Average (Beginner Proficiency)","","2 questions asked till the mid of the class. More CFUs needed"],"30":["Average (Beginner Proficiency)","No distruptions",""],"29":["Good (Advanced Proficiency)","","Checked, Mistakes identified"],"7":["Good (Advanced Proficiency)","","opened with pre reqs - Asked questions about pre reqs - Students are explaining pre reqs."]}},{"file":"Saba_Sajid.xlsx","name":"Saba Sajid","subject":"Eng","grade":"tenth / Tenth","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Poem by Emily Dickson","strengths":"Students are very good in english to urdu translation. Explained the urdu definition of the poem.","improvements":"Pace needs to slow down. - (Main idea kia hai? Answers this question herself)","comments":"Imported from baseline sheet Saba_Sajid.xlsx. Sheet overall: 1.0 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 2-E Practice: Average (1). Observer comments: Opened with some questions. Instructions are in English._Explaining the poem in urdu. - Is the topic explaining moral of the poem or poem comprehension. - Only read the stanze once and explained it in urdu for 3 mints. Cramming observed.","r":{"1":["Average (Beginner Proficiency)","","aligned and rigorous"],"10":["Good (Advanced Proficiency)","","Sound and pitch is good, Movement happening."],"8":["Average (Beginner Proficiency)","","Observed"],"28":["Inadequate","",""],"30":["Average (Beginner Proficiency)","No distruptions","TA?"],"29":["Average (Beginner Proficiency)","","No mistakes are corrected or identified"],"7":["Average (Beginner Proficiency)","","Opened with questions"]}},{"file":"Saba_bibi.xlsx","name":"Saba Bibi","subject":"Eng","grade":"3","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Picnic with family","strengths":"Interesting opening with smile and caring tone. Asking group wise (Show some built routines). Instructions in English","improvements":"students might know the answer but hand raising instruction could help them know when to answer.","comments":"Imported from baseline sheet Saba_bibi.xlsx. Sheet overall: 1.44 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Built groups and procedures, need more rules for participation and answering | 10-E Activity Based Teaching: Average (1) – Brought a box full of things for picnic | 2-E Practice: Average (1) – Students are getting enough chances..","r":{"10":["Excellent (Exemplary)","Complete engagement","Appropriate tone, good teacher voice, pitch is perfect. Smiling and moving in the classroom"],"8":["Average (Beginner Proficiency)","","Basic connection built"],"28":["Good (Advanced Proficiency)","","Not assesing the whole class"],"30":["Good (Advanced Proficiency)","","Hand raise rule inforced time and again"],"29":["Average (Beginner Proficiency)","","some mistakes are identified some spelling mistakes are there"],"7":["Average (Beginner Proficiency)","","Hook, CPK, CFUs."]}},{"file":"Sajda_Bibi.xlsx","name":"Sajida Bibi","subject":"Maths","grade":"KG","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Subtraction","strengths":"Students are raising hands. Almost 100% hands were rasied when she asked them to come on the board.","improvements":"Students are just repeating her_ No CFU is relaible. Lets ask students to participate willingly.","comments":"Imported from baseline sheet Sajda_Bibi.xlsx. Sheet overall: 1.0 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Some procedures are built but work is needed. | 10-E Activity Based Teaching: Average (1) – Activities happened | 2-E Practice: Average (1) – All students did not get eqaul chance of participation. Import assumptions: date not recorded, set to 2026-11-30; observer not recorded, set to Umair. Observer comments: Instead of smile kru sary bring smile on their faces.","r":{"10":["Good (Advanced Proficiency)","90% class is engaged","Voice, Tone and movement"],"8":["Inadequate","",""],"28":["Average (Beginner Proficiency)","","Asked multiple questions to check for understanding but average relaibility."],"30":["Average (Beginner Proficiency)","","Distrptions are happening, her locus of control is very limited. She is focused on the group she is talking to. Leading to other getting disengaged."],"29":["Average (Beginner Proficiency)","","Checks copies but doesn’t correct mistakes."],"7":["Average (Beginner Proficiency)","","Opened up with 4 stick in her hand, removes 2 and ask students \"Ab kitni bachin\""]}},{"file":"Sumbal.xlsx","name":"Sumbal Manzoor","subject":"Eng","grade":"PG / KG","date":"2026-12-01","type":"Baseline","coach":"Umair","duration":45,"topic":"Alphabet \"G g\"","strengths":"Sits with students_ Engages students but could maximise engagement and curiousity. Student oriented class (Asks students for what we should do). Students manage the classroom materials. Shuffles students who are making distruptions. Brings them close to herself.","improvements":"Reward system is required (Students have energy and we need to utilise it.).","comments":"Imported from baseline sheet Sumbal.xlsx. Sheet overall: 1.89 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Some routine are built around the class. We need structure | 10-E Activity Based Teaching: Excellent (3) – Showed pictures_ Became a doctor_ brought clothes for students to fold. | 2-E Practice: Average (1). Observer comments: Very intresting class, Students are in a very safe enviroment. They love to show their work to their teacher. After some good habbits activities-> Started story afterwards (Story built socioemotional learning). For building literacy we need to speak more in english.","r":{"10":["Excellent (Exemplary)","Explanations are coherent, cohesive and correct, and the key points are presented purposefully and memorably with real-life examples. Teacher can explain ways of presenting the teaching content. Style of expression, tone, pace, volume and body language are such that the whole class (95%+) is attentive and interested. Taking advantage of opportunities for further progress towards the goals, changing the lesson plan purposefully as needed.","Speaks in child friendly tone. Stays around and near the students. Dressed like a doctor"],"28":["Average (Beginner Proficiency)","","Questions are good"],"30":["Average (Beginner Proficiency)","","Not reinforcing any rules. Not a lot of distrptions. Class is 80% engaged."],"29":["Good (Advanced Proficiency)","",""],"35":["Excellent (Exemplary)","Teacher creates a positive and pleasant atmosphere and includes elements of joy throughout the whole lesson in a planned way (e.g., doing revision in the form of a game). The whole class (95%+) is enjoying learning and participating happily. Students also express joy at each other's success.","She is dressed like a doctor, students are engaging with enthusiasm"],"7":["Good (Advanced Proficiency)","","Opened with Very intresting and engaging activity (Coughing and toothbrush pcitures and images)"]}},{"file":"Tania.xlsx","name":"Tania Nosheen","subject":"Math","grade":"2","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":45,"topic":"Multiplicatiom","strengths":"Activity done. Wrote the topic on the board.","improvements":"No structure in the class. Shee looked frsutrated. Need to create more freedom and space for students to participate more freely.","comments":"Imported from baseline sheet Tania.xlsx. Sheet overall: 1.0 (Average (Beginner Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Average (1) – Students were raising hands. | 10-E Activity Based Teaching: Average (1) – Observed. | 2-E Practice: Average (1). Import assumptions: date not recorded, set to 2026-11-30; observer not recorded, set to Umair. Observer comments: Used sticks for activity of tables. Instructions were not clear for the activity. Students do no know how to use the sticks. Acitivty is not relaible, students are not learning the concept. She is wastong time on table although her topic is different. She's teaching table of 2.","r":{"10":["Average (Beginner Proficiency)","","Tone, Pitch, Body langauge frustated"],"8":["Average (Beginner Proficiency)","Observed",""],"28":["Inadequate","","Multiple asked. Not relaible"],"30":["Average (Beginner Proficiency)","",""],"7":["Good (Advanced Proficiency)","","Opened with prerequisites and a daily calender reference."]}},{"file":"Tayaba_bibi.xlsx","name":"Tayyaba Bibi","subject":"Urdu","grade":" / 7th","date":"2026-11-30","type":"Baseline","coach":"Umair","duration":40,"topic":"Trafiic rules","strengths":"Aksing for oppinions (Apky khiyal men kitny log qanoon par amal krty hain), Inforced hand raising. Used visuals from the book, Cricitcal thinking is being bult using (Q\")","improvements":"Took a lot of time in opening. Better to explain the meaning with context. Make it fun and interesting. More fun is next goal.","comments":"Imported from baseline sheet Tayaba_bibi.xlsx. Sheet overall: 1.89 (Good (Advanced Proficiency)) on the 19-action sheet rubric. Sheet-only ratings not scored here: 5-E lesson Steps (procedures): Good (2) – Opening, New material, CFUs, Activity | 10-E Activity Based Teaching: Average (1) – Used toy cars to show trafiic rules | 2-E Practice: Average (1) – board could've been used for some written pratice. Import assumptions: observer not recorded, set to Umair; type not recorded, set to Baseline.","r":{"10":["Excellent (Exemplary)","Full attention and engagement","Complete engaged, body gestures, tone, pitch voice and is good"],"8":["Good (Advanced Proficiency)","Observed","CFU based CPK, Intresting and engaging"],"28":["Good (Advanced Proficiency)","Assesing happened","Rigorous questions"],"30":["Good (Advanced Proficiency)","very managed classroom with good engagement","No distruptions"],"29":["Good (Advanced Proficiency)","",""],"7":["Good (Advanced Proficiency)","","Openend with connecting to prior knowledge(Kal hamne kia prha tha), Wrote topic on the board, asked students to explain the topic."]}}];
  const SEED_DEMO_TOPICS = ["Active & Passive Voice Basics", "Letter Writing & Structure"];
  function importBaselines(teachers) {
    let n = 0;
    BASELINE_IMPORT.forEach(b => {
      const t = teachers.find(x => x.campus === "Dhallah" && x.name === b.name); if (!t) return;
      if ((t.observations || []).some(o => o.importedFrom)) return;
      t.observations = (t.observations || []).filter(o => SEED_DEMO_TOPICS.indexOf(o.topic) < 0);
      if (t.observations.length) return;
      const ratings = {};
      for (let i = 1; i <= 37; i++) ratings[i] = { rating: "Not Observed", evidence: "", examples: "" };
      Object.keys(b.r).forEach(k => { ratings[k] = { rating: b.r[k][0], evidence: b.r[k][1], examples: b.r[k][2] }; });
      t.observations.push({ obsId: "OBS-01", date: b.date, type: b.type, coach: b.coach, duration: b.duration, subject: b.subject || t.subject, gradeSection: b.grade || t.grade, topic: b.topic, strengths: b.strengths, improvements: b.improvements, comments: b.comments, ratings: ratings, importedFrom: b.file });
      if (b.subject) t.subject = b.subject; if (b.grade) t.grade = b.grade; t.coach = b.coach; n++;
    });
    return n;
  }
  // Remove built-in demo data (sample observations, plans, enrollments); real entries are never touched
  const DEMO_OBS_COMMENT = "Observation logged and reviewed with teacher during post-lesson debrief.";
  const DEMO_PLAN_IDS = ["CP-101", "CP-102", "CP-103"];
  function stripDemo(teachers) {
    let n = 0;
    teachers.forEach(t => {
      const had = (t.observations || []).length;
      t.observations = (t.observations || []).filter(o => o.comments !== DEMO_OBS_COMMENT);
      t.coachingPlans = (t.coachingPlans || []).filter(p => DEMO_PLAN_IDS.indexOf(p.id) < 0);
      if (t.observations.length !== had) { t.workshopId = ""; t.trainingStatus = "Not Enrolled"; n++; }
    });
    return n;
  }
  
    // ===== Coaches: managed list used by every coach drop-down =====
    const LEGACY_COACHES = ["Tariq Mahmood", "Saima Raza", "Hassan Javed", "Umair"];   // placeholder / short names -> first coach in the list
    function normalizeCoachNames(teachers, list) {
      const out = (list && list.length) ? list.slice() : ["Umair Abdullah"], main = out[0];
      const fix = n => { n = (n || "").trim(); if (!n || LEGACY_COACHES.indexOf(n) >= 0) return main; if (out.indexOf(n) < 0) out.push(n); return n; };
      teachers.forEach(t => { t.coach = fix(t.coach); (t.observations || []).forEach(o => { o.coach = fix(o.coach); }); });
      return out;
    }
    function setCoachValue(id, val) {
      const el = document.getElementById(id); if (!el) return;
      if (val && !Array.prototype.some.call(el.options, o => o.value === val)) { const o = document.createElement("option"); o.value = val; o.textContent = val; el.appendChild(o); }
      el.value = val || (el.options[0] ? el.options[0].value : "");
    }
    function coachOptionsHtml(selected) {
      const list = appState.coaches.slice(); if (selected && list.indexOf(selected) < 0) list.push(selected);
      return list.map(c => `<option value="${escapeHtml(c)}" ${c === selected ? "selected" : ""}>${escapeHtml(c)}</option>`).join("");
    }
    function coachSelectHtml(t) {
      return `<select onchange="setTeacherCoach('${t.id}', this.value)" class="w-full px-2 py-1 rounded-lg border border-slate-300 text-sm font-semibold bg-white">${coachOptionsHtml(t.coach)}</select>`;
    }
    function populateCoachSelects() {
      ["t-coach", "obs-coach", "coach-assign-coach"].forEach(id => {
        const el = document.getElementById(id); if (!el) return;
        const cur = el.value; el.innerHTML = coachOptionsHtml(""); if (cur) setCoachValue(id, cur);
      });
    }
    function renderCoachPanel() {
      const chips = document.getElementById("coach-chips"); if (!chips) return;
      chips.innerHTML = appState.coaches.map((c, i) => {
        const n = appState.teachers.filter(t => t.coach === c).length;
        return `<span class="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-900">${escapeHtml(c)}<span class="px-1.5 py-0.5 rounded-full bg-white border border-teal-200 text-[10px] text-teal-700">${n} teacher${n === 1 ? "" : "s"}</span><button type="button" onclick="coachRemove(${i})" class="w-5 h-5 rounded-full text-teal-700 hover:bg-teal-100" aria-label="Remove coach">✕</button></span>`;
      }).join("");
      const cs = document.getElementById("coach-assign-campus");
      if (cs) { const cur = cs.value || "ALL"; cs.innerHTML = '<option value="ALL">all campuses</option>' + IFEEL_CAMPUSES.map(c => `<option value="${c}">${c}</option>`).join(""); cs.value = cur; }
      populateCoachSelects();
    }
    function coachAdd() {
      const inp = document.getElementById("coach-new-name"), name = (inp.value || "").trim().replace(/\s+/g, " ");
      if (!name) { showToast("Enter the coach's full name.", "warning"); return; }
      if (appState.coaches.some(c => c.toLowerCase() === name.toLowerCase())) { showToast(name + " is already in the list.", "warning"); return; }
      appState.coaches.push(name); inp.value = ""; saveState(); renderCoachPanel(); showToast("Coach added: " + name + ".");
    }
    function coachRemove(i) {
      const c = appState.coaches[i]; if (c === undefined) return;
      if (appState.coaches.length <= 1) { showToast("At least one coach is needed.", "warning"); return; }
      const n = appState.teachers.filter(t => t.coach === c).length;
      if (n) { showToast(`${n} teacher${n === 1 ? " is" : "s are"} assigned to ${c}. Reassign them first.`, "warning"); return; }
      showConfirmModal("Remove coach?", `${c} will be removed from the coach drop-downs. Past observation records keep their name.`, () => {
        appState.coaches = appState.coaches.filter(x => x !== c); saveState(); renderCoachPanel(); showToast(c + " removed.");
      });
    }
    function coachAssign() {
      const campus = document.getElementById("coach-assign-campus").value, coach = document.getElementById("coach-assign-coach").value;
      const list = appState.teachers.filter(t => campus === "ALL" || t.campus === campus);
      if (!coach || !list.length) { showToast("Nothing to assign.", "warning"); return; }
      showConfirmModal("Assign coach?", `${coach} will become the assigned coach of ${list.length} teacher${list.length === 1 ? "" : "s"} (${campus === "ALL" ? "all campuses" : campus}). Past observation records keep the coach who made them.`, () => {
        list.forEach(t => { t.coach = coach; }); saveState(); renderCoachPanel();
        try { renderOnboardingDirectory(); } catch (e) {}
        showToast(`${coach} assigned to ${list.length} teacher${list.length === 1 ? "" : "s"}.`);
      });
    }
    function setTeacherCoach(tid, coach) {
      const t = appState.teachers.find(x => x.id === tid); if (!t) return;
      t.coach = coach; saveState(); renderCoachPanel();
      if (appState.selectedTeacherId === tid) renderSingleTeacherDashboard();
      showToast(`${t.name}: coach is now ${coach}.`);
    }

    // ===== Staff type: Teacher / Teacher & Coordinator / Coordinator (does not teach) =====
    const STAFF_TYPES = ["Teacher", "Teacher & Coordinator", "Coordinator (does not teach)"];
    function ensureStaffTypes(teachers) {
      teachers.forEach(t => { if (STAFF_TYPES.indexOf(t.staffType) < 0) t.staffType = /Coordinator/.test(t.roleNote || "") ? "Teacher & Coordinator" : "Teacher"; });
    }
    function staffSelectHtml(t, cls) {
      return `<select onchange="setStaffType('${t.id}', this.value)" class="${cls}">${STAFF_TYPES.map(o => `<option value="${escapeHtml(o)}" ${o === t.staffType ? "selected" : ""}>${escapeHtml(o)}</option>`).join("")}</select>`;
    }
    function staffTone(t) {
      return t.staffType === "Teacher" ? "border-slate-300 text-slate-700 bg-white" : t.staffType.indexOf("Coordinator (") === 0 ? "border-amber-300 bg-amber-50 text-amber-800" : "border-indigo-300 bg-indigo-50 text-indigo-800";
    }
    function setStaffType(tid, v) {
      const t = appState.teachers.find(x => x.id === tid); if (!t || STAFF_TYPES.indexOf(v) < 0) return;
      t.staffType = v;
      if (t.roleNote === "Classroom Teacher" || t.roleNote === "Campus Coordinator") t.roleNote = v === "Teacher" ? "Classroom Teacher" : "Campus Coordinator";
      saveState(); renderOnboardingDirectory();
      if (appState.selectedTeacherId === tid) { try { renderSingleTeacherDashboard(); } catch (e) {} }
      showToast(`${t.name}: ${v}.`);
    }

    // ===== Saving files: hosted artifact (downloads capability) or plain browser download =====
    async function saveFile(filename, data, mime) {
      try {
        if (window.claude && typeof window.claude.use === "function") {
          const dl = await window.claude.use("downloads");
          if (dl && typeof dl.save === "function") { await dl.save({ filename: filename, data: data }); return true; }
        }
      } catch (e) {
        if (e && e.code === "declined") return false;
        console.warn("downloads capability failed, using browser download", e);
      }
      try {
        const blob = data instanceof Blob ? data : new Blob([data], { type: mime || "application/octet-stream" });
        const url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        return true;
      } catch (e) { showToast("Download is not available in this view.", "warning"); return false; }
    }

    // ===== Biodata =====
    const BIO_FIELDS = [["phone", "Phone number", "tel", "03xx-xxxxxxx"], ["email", "Email", "email", "name@example.com"], ["cnic", "CNIC", "text", "12345-1234567-1"], ["dob", "Date of birth", "date", ""], ["joining", "Date of joining iFeel", "date", ""], ["emergency", "Emergency contact number", "tel", "03xx-xxxxxxx"], ["qualification", "Qualification", "text", "e.g., M.Sc. Mathematics, B.Ed."], ["address", "Address", "text", "House / street / area / city"]];
    function bioValue(t, k) { return k === "joining" ? (t.joiningDate || "") : ((t.bio || {})[k] || ""); }
    function bioSectionHtml(t) {
      const E = escapeHtml;
      return `<div>
        <div class="flex items-center justify-between gap-2 mb-2"><h4 class="font-bold text-slate-900 text-sm">Biodata <span class="font-normal text-xs text-slate-500">(editable)</span></h4>
          <button type="button" onclick="saveBio('${t.id}')" class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition">Save biodata</button></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${BIO_FIELDS.map(f => `<div class="${f[0] === "address" ? "sm:col-span-2" : ""}"><label class="block text-[11px] font-semibold text-slate-600 mb-1">${f[1]}</label><input type="${f[2]}" id="bio-${f[0]}" value="${E(bioValue(t, f[0]))}" placeholder="${E(f[3])}" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs" /></div>`).join("")}</div>
      </div>`;
    }
    function saveBio(tid) {
      const t = appState.teachers.find(x => x.id === tid); if (!t) return;
      const v = k => { const el = document.getElementById("bio-" + k); return el ? el.value.trim() : ""; };
      const warn = [];
      if (v("email") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) warn.push("email");
      if (v("cnic") && !/^\d{5}-?\d{7}-?\d$/.test(v("cnic"))) warn.push("CNIC");
      t.bio = t.bio || {};
      BIO_FIELDS.forEach(f => { if (f[0] === "joining") t.joiningDate = v("joining"); else t.bio[f[0]] = v(f[0]); });
      saveState(); renderProfilePanel();
      showToast(warn.length ? `Biodata saved. Please check the ${warn.join(" and ")} format.` : "Biodata saved.", warn.length ? "warning" : "success");
    }

    // ===== Coordinator observation tracker =====
    const COORD_AREAS = [["attendance", "Teacher attendance & punctuality management"], ["walkthrough", "Classroom walkthroughs & monitoring"], ["coaching", "Coaching & feedback to teachers"], ["cover", "Timetable, substitution & cover management"], ["discipline", "Student discipline & welfare"], ["parents", "Parent communication & complaints"], ["records", "Reports, records & deadlines"], ["leadership", "Leadership, teamwork & initiative"]];
    const isCoordinator = t => /Coordinator/.test(t.staffType || "");
    function coordScore(label) { const o = RATING_OPTIONS.find(x => x.label === label); return o ? o.score : null; }
    function coordAvg(ob) {
      const sc = COORD_AREAS.map(a => coordScore((ob.ratings[a[0]] || {}).rating)).filter(v => v !== null);
      return sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length : null;
    }
    function renderCoordPanel() {
      const el = document.getElementById("st-coord-panel"); if (!el) return;
      const t = appState.teachers.find(x => x.id === appState.selectedTeacherId);
      if (!t || !isCoordinator(t)) { el.innerHTML = ""; el.classList.add("hidden"); return; }
      el.classList.remove("hidden");
      const E = escapeHtml, list = t.coordObs = t.coordObs || [];
      const avgs = list.map(coordAvg), last = avgs.length ? avgs[avgs.length - 1] : null, first = avgs.length ? avgs[0] : null;
      const today = new Date(), td = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
      const opts = '<option value="Not Observed">Not observed</option>' + RATING_OPTIONS.map(o => `<option value="${E(o.label)}">${E(o.short)}</option>`).join("");
      const hist = list.length ? list.slice().reverse().map(ob => {
        const a = coordAvg(ob);
        return `<div class="rounded-xl border border-slate-200 overflow-hidden"><div class="px-4 py-2.5 bg-slate-50 flex flex-wrap items-center justify-between gap-2"><div><strong class="text-sm text-slate-900">${E(ob.id)}</strong> <span class="text-xs text-slate-500">${E(ob.date)} · Observer: ${E(ob.observer || "—")}</span></div><div class="flex items-center gap-2"><span class="px-2.5 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">${a === null ? "—" : fmtScore(a)}</span>${a === null ? "" : `<span class="text-xs font-semibold text-slate-600">${E(getProficiencyLevel(a).split(" (")[0])}</span>`}<button type="button" onclick="coordDelete('${t.id}', '${ob.id}')" class="text-[11px] font-semibold text-rose-700 underline">Delete</button></div></div>
          <div class="overflow-x-auto"><table class="w-full text-left text-xs"><tbody class="divide-y divide-slate-100">${COORD_AREAS.map(ar => { const r = ob.ratings[ar[0]] || {}, rating = r.rating || "Not Observed"; return `<tr><td class="px-4 py-1.5 text-slate-700 w-1/2">${E(ar[1])}</td><td class="px-3 py-1.5 font-semibold ${rating === "Not Observed" ? "text-slate-400" : "text-slate-900"}">${E(rating.split(" (")[0])}</td><td class="px-3 py-1.5 text-slate-600">${E(r.note || "")}</td></tr>`; }).join("")}</tbody></table></div>
          ${(ob.strengths || ob.improvements) ? `<div class="px-4 py-2 text-xs text-slate-600 border-t border-slate-100 space-y-1">${ob.strengths ? `<p><strong>Strengths:</strong> ${E(ob.strengths)}</p>` : ""}${ob.improvements ? `<p><strong>To improve:</strong> ${E(ob.improvements)}</p>` : ""}</div>` : ""}</div>`;
      }).join("") : '<p class="text-xs text-slate-500 p-4 border border-dashed border-slate-300 rounded-lg">No coordinator observations yet. Record the first one below.</p>';
      const everyone = appState.teachers.filter(isCoordinator).map(c => { const o = c.coordObs || [], l = o.length ? coordAvg(o[o.length - 1]) : null; return `<tr class="hover:bg-slate-50"><td class="px-3 py-2 font-semibold text-slate-900">${E(c.name)}</td><td class="px-3 py-2">${E(c.campus)}</td><td class="px-3 py-2">${E(c.staffType)}</td><td class="px-3 py-2 text-center">${o.length}</td><td class="px-3 py-2 font-mono font-bold">${l === null ? "—" : fmtScore(l)}</td><td class="px-3 py-2 text-right"><button type="button" onclick="navigateToSingleTeacher('${c.id}')" class="px-2.5 py-1 rounded-lg border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-white">Open</button></td></tr>`; }).join("");
      el.innerHTML = `<div class="px-5 py-4 bg-amber-600 text-white"><h3 class="font-bold text-sm uppercase tracking-wider">Coordinator Observation Tracker</h3><p class="text-xs text-amber-100 mt-0.5">Monitors ${E(t.name)}'s performance as a coordinator · ${E(t.campus)}</p></div>
        <div class="p-5 space-y-6">
          <div class="flex flex-wrap gap-2 text-[11px] font-bold"><span class="px-2.5 py-1 rounded-full bg-slate-900 text-white">${list.length} observation${list.length === 1 ? "" : "s"}</span>${last !== null ? `<span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800">Latest ${fmtScore(last)}</span>` : ""}${list.length > 1 && first !== null && last !== null ? `<span class="px-2.5 py-1 rounded-full border ${last - first >= 0 ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-rose-50 border-rose-300 text-rose-800"}">Change since first ${last - first >= 0 ? "+" : ""}${(last - first).toFixed(2)} (${last - first >= 0 ? "+" : ""}${scorePct(last - first)} pts)</span>` : ""}</div>
          <div class="space-y-3">${hist}</div>
          <div class="rounded-xl border border-amber-300 bg-amber-50/40 p-4 space-y-3">
            <h4 class="font-bold text-slate-900 text-sm">Record a new coordinator observation</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Date</label><input type="date" id="co-date" value="${td}" class="w-full px-2.5 py-2 rounded-lg border border-slate-300" /></div><div><label class="block font-semibold text-slate-700 mb-1">Observer</label><select id="co-observer" class="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white">${coachOptionsHtml(appState.coaches[0])}</select></div></div>
            <div class="space-y-2">${COORD_AREAS.map(ar => `<div class="grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs"><label class="md:col-span-5 font-semibold text-slate-700">${E(ar[1])}</label><select id="co-r-${ar[0]}" class="md:col-span-3 px-2.5 py-2 rounded-lg border border-slate-300 bg-white">${opts}</select><input type="text" id="co-n-${ar[0]}" placeholder="Evidence / note" class="md:col-span-4 px-2.5 py-2 rounded-lg border border-slate-300" /></div>`).join("")}</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"><div><label class="block font-semibold text-slate-700 mb-1">Strengths</label><textarea id="co-str" rows="2" class="w-full px-2.5 py-2 rounded-lg border border-slate-300"></textarea></div><div><label class="block font-semibold text-slate-700 mb-1">Areas to improve</label><textarea id="co-imp" rows="2" class="w-full px-2.5 py-2 rounded-lg border border-slate-300"></textarea></div></div>
            <button type="button" onclick="coordSave('${t.id}')" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition">Save coordinator observation</button>
          </div>
          <div><h4 class="font-bold text-slate-900 text-sm mb-2">All coordinators</h4><div class="overflow-x-auto rounded-lg border border-slate-200"><table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="px-3 py-2">Coordinator</th><th class="px-3 py-2">Campus</th><th class="px-3 py-2">Type</th><th class="px-3 py-2 text-center">Obs</th><th class="px-3 py-2">Latest</th><th></th></tr></thead><tbody class="divide-y divide-slate-100">${everyone}</tbody></table></div></div>
        </div>`;
    }
    function coordSave(tid) {
      const t = appState.teachers.find(x => x.id === tid); if (!t) return;
      const ratings = {}; let rated = 0;
      COORD_AREAS.forEach(a => { const r = document.getElementById("co-r-" + a[0]).value, n = document.getElementById("co-n-" + a[0]).value.trim(); ratings[a[0]] = { rating: r, note: n }; if (r !== "Not Observed") rated++; });
      if (!rated) { showToast("Rate at least one area before saving.", "warning"); return; }
      const nextNo = (t.coordObs || []).reduce((m, o) => Math.max(m, parseInt(String(o.id).replace(/^COB-0*(\d+).*$/, "$1"), 10) || 0), 0) + 1;
      (t.coordObs = t.coordObs || []).push({ id: "COB-" + String(nextNo).padStart(2, "0"), date: document.getElementById("co-date").value, observer: document.getElementById("co-observer").value, ratings: ratings, strengths: document.getElementById("co-str").value.trim(), improvements: document.getElementById("co-imp").value.trim() });
      saveState(); renderCoordPanel(); showToast("Coordinator observation saved for " + t.name + ".");
    }
    function coordDelete(tid, id) {
      const t = appState.teachers.find(x => x.id === tid); if (!t) return;
      showConfirmModal("Delete coordinator observation?", "This removes " + id + " from " + t.name + "'s coordinator record.", () => { t.coordObs = (t.coordObs || []).filter(o => o.id !== id); saveState(); renderCoordPanel(); showToast("Coordinator observation deleted."); });
    }

    // ===== Premade teacher report (PDF, built in the page, no library) =====
    const REPORT_LOGO_B64 = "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", REPORT_LOGO_W = 168, REPORT_LOGO_H = 192;
    const HW = { " ": 278, "!": 278, '"': 355, "#": 556, "$": 556, "%": 889, "&": 667, "'": 191, "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278, ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556, "@": 1015, "_": 556,
      a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
      A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611 };
    function pdfSan(s) {
      return String(s == null ? "" : s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/[\u2022\u00B7]/g, "-").replace(/[\u2713\u2714]/g, "v").replace(/\s+/g, " ").replace(/[^\x20-\x7E\xA0-\xFF]/g, "?").trim();
    }
    function pdfW(str, size, bold) { let w = 0; for (const ch of str) w += (HW[ch] !== undefined ? HW[ch] : 556); return w / 1000 * size * (bold ? 1.06 : 1); }
    function pdfWrap(text, size, bold, maxW) {
      const out = [];
      String(text == null ? "" : text).split("\n").forEach(par => {
        const words = pdfSan(par).split(" "); let line = "";
        words.forEach(w => {
          const t = line ? line + " " + w : w;
          if (pdfW(t, size, bold) <= maxW) { line = t; return; }
          if (line) out.push(line);
          if (pdfW(w, size, bold) > maxW) { let chunk = ""; for (const ch of w) { if (pdfW(chunk + ch, size, bold) > maxW) { out.push(chunk); chunk = ch; } else chunk += ch; } line = chunk; } else line = w;
        });
        out.push(line);
      });
      return out.length ? out : [""];
    }
    function pdfStr(s) { return pdfSan(s).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)"); }

    function PdfDoc(title) {
      const PW = 595.28, PH = 841.89, M = 40, CW = PW - 2 * M, BOTTOM = PH - 46, TEAL = [0.05, 0.46, 0.42], INK = [0.06, 0.09, 0.16], GREY = [0.39, 0.45, 0.55];
      const d = { pages: [], y: 0, cur: null, CW: CW, M: M };
      const f = n => (Math.round(n * 100) / 100).toString();
      const rgb = c => f(c[0]) + " " + f(c[1]) + " " + f(c[2]);
      d.newPage = function () {
        d.cur = []; d.pages.push(d.cur);
        if (d.pages.length > 1) { d.text(M, 20, "iFeel · " + title, 7.5, false, GREY); d.rect(M, 34, CW, 0.6, TEAL); d.y = 46; } else d.y = M;
      };
      d.text = function (x, yTop, s, size, bold, col) { d.cur.push("BT /" + (bold ? "F2" : "F1") + " " + f(size) + " Tf " + rgb(col || INK) + " rg " + f(x) + " " + f(PH - yTop - size * 0.8) + " Td (" + pdfStr(s) + ") Tj ET"); };
      d.rect = function (x, yTop, w, h, col) { d.cur.push(rgb(col) + " rg " + f(x) + " " + f(PH - yTop - h) + " " + f(w) + " " + f(h) + " re f"); };
      d.ensure = function (h) { if (d.y + h > BOTTOM) d.newPage(); };
      d.gap = function (h) { d.y += h; };
      d.h1 = function (t) { d.ensure(40); d.gap(6); d.rect(M, d.y, CW, 18, TEAL); d.text(M + 8, d.y + 4.5, t, 10, true, [1, 1, 1]); d.y += 26; };
      d.h2 = function (t) { d.ensure(30); d.text(M, d.y, t, 9.5, true, TEAL); d.y += 15; };
      d.para = function (t, size, col, bold) { size = size || 8.5; pdfWrap(t, size, bold, CW).forEach(l => { d.ensure(size + 4); d.text(M, d.y, l, size, bold, col); d.y += size + 3.5; }); d.y += 2; };
      d.kv = function (pairs, cols) {
        cols = cols || 2; const cw = CW / cols;
        for (let i = 0; i < pairs.length; i += cols) {
          const row = pairs.slice(i, i + cols).map(p => ({ k: p[0], lines: pdfWrap(p[1] === "" || p[1] == null ? "-" : p[1], 8.5, false, cw - 10) }));
          const h = 11 + Math.max.apply(null, row.map(r => r.lines.length)) * 11.5 + 4; d.ensure(h);
          row.forEach((r, j) => { const x = M + j * cw; d.text(x, d.y, r.k.toUpperCase(), 6.5, true, GREY); r.lines.forEach((l, n) => d.text(x, d.y + 9 + n * 11.5, l, 8.5, false, INK)); });
          d.y += h;
        }
        d.y += 3;
      };
      // cols: [{h, w, align}], rows: arrays of string | {t, bold, col, bar}
      d.table = function (cols, rows, opt) {
        opt = opt || {}; const size = opt.size || 7.5, lh = size + 3, tot = cols.reduce((a, c) => a + c.w, 0), k = CW / tot, ws = cols.map(c => c.w * k);
        const head = () => { d.ensure(20); d.rect(M, d.y, CW, 15, [0.93, 0.95, 0.96]); let x = M; cols.forEach((c, i) => { d.text(x + 4, d.y + 3.5, c.h, 7, true, GREY); x += ws[i]; }); d.y += 15; };
        head();
        rows.forEach((r, ri) => {
          const cells = r.map((c, i) => { const o = (c && typeof c === "object") ? c : { t: c }; return { o: o, lines: o.bar !== undefined ? [""] : pdfWrap(o.t === "" || o.t == null ? "-" : o.t, size, o.bold, ws[i] - 8) }; });
          const rh = Math.max.apply(null, cells.map(c => c.lines.length)) * lh + 5;
          if (d.y + rh > BOTTOM) { d.newPage(); head(); }
          if (ri % 2 === 1) d.rect(M, d.y, CW, rh, [0.975, 0.98, 0.985]);
          let x = M;
          cells.forEach((c, i) => {
            if (c.o.bar !== undefined) { const bw = ws[i] - 46; d.rect(x + 4, d.y + rh / 2 - 3, bw, 6, [0.88, 0.9, 0.92]); d.rect(x + 4, d.y + rh / 2 - 3, Math.max(0, Math.min(1, c.o.bar)) * bw, 6, TEAL); d.text(x + bw + 8, d.y + rh / 2 - size * 0.4, c.o.label || "", size, true, INK); }
            else c.lines.forEach((l, n) => { const al = cols[i].align, tx = al === "r" ? x + ws[i] - 4 - pdfW(l, size, c.o.bold) : al === "c" ? x + (ws[i] - pdfW(l, size, c.o.bold)) / 2 : x + 4; d.text(tx, d.y + 2.5 + n * lh, l, size, c.o.bold, c.o.col); });
            x += ws[i];
          });
          d.rect(M, d.y + rh - 0.4, CW, 0.4, [0.88, 0.9, 0.92]); d.y += rh;
        });
        d.y += 6;
      };
      d.build = function () {
        const enc = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
        const bin = atob(REPORT_LOGO_B64), img = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);
        const n = d.pages.length, objs = [];
        const kids = []; for (let p = 0; p < n; p++) kids.push((7 + p * 2 + 1) + " 0 R");
        objs[1] = enc("<< /Type /Catalog /Pages 2 0 R >>");
        objs[2] = enc("<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>");
        objs[3] = enc("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
        objs[4] = enc("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
        const head = enc("<< /Type /XObject /Subtype /Image /Width " + REPORT_LOGO_W + " /Height " + REPORT_LOGO_H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + img.length + " >>\nstream\n"), tail = enc("\nendstream");
        const im = new Uint8Array(head.length + img.length + tail.length); im.set(head, 0); im.set(img, head.length); im.set(tail, head.length + img.length); objs[5] = im;
        objs[6] = enc("<< >>");
        d.pages.forEach((ops, p) => {
          const footer = "BT /F1 7 Tf " + rgb(GREY) + " rg " + f(M) + " 26 Td (" + pdfStr("Confidential - iFeel teacher record. Generated " + d.generated) + ") Tj ET BT /F1 7 Tf " + rgb(GREY) + " rg " + f(PW - M - 40) + " 26 Td (" + pdfStr("Page " + (p + 1) + " of " + n) + ") Tj ET";
          const logo = p === 0 && d.logoBox ? "q " + f(d.logoBox.w) + " 0 0 " + f(d.logoBox.h) + " " + f(d.logoBox.x) + " " + f(PH - d.logoBox.y - d.logoBox.h) + " cm /Im1 Do Q " : "";
          const body = enc(logo + ops.join("\n") + "\n" + footer);
          const a = enc("<< /Length " + body.length + " >>\nstream\n"), z = enc("\nendstream");
          const stream = new Uint8Array(a.length + body.length + z.length); stream.set(a, 0); stream.set(body, a.length); stream.set(z, a.length + body.length);
          objs[7 + p * 2] = stream;
          objs[7 + p * 2 + 1] = enc("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + f(PW) + " " + f(PH) + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Im1 5 0 R >> >> /Contents " + (7 + p * 2) + " 0 R >>");
        });
        const parts = [], offs = []; let len = 0;
        const push = u => { parts.push(u); len += u.length; };
        push(enc("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));
        for (let i = 1; i < objs.length; i++) { offs[i] = len; push(enc(i + " 0 obj\n")); push(objs[i]); push(enc("\nendobj\n")); }
        const xr = len; let x = "xref\n0 " + objs.length + "\n0000000000 65535 f \n";
        for (let i = 1; i < objs.length; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
        x += "trailer\n<< /Size " + objs.length + " /Root 1 0 R >>\nstartxref\n" + xr + "\n%%EOF"; push(enc(x));
        const out = new Uint8Array(len); let o = 0; parts.forEach(u => { out.set(u, o); o += u.length; });
        return out;
      };
      d.newPage();
      return d;
    }

    function repOpenDay(campus, key) {
      const fl = ((appState.dayFlags || {})[campus] || {})[key]; if (typeof fl === "boolean") return fl;
      const wd = new Date(+key.slice(0, 4), +key.slice(5, 7) - 1, +key.slice(8, 10)).getDay(); return wd >= 1 && wd <= 5;
    }
    function repGroup(st) { return st.indexOf("Casual") === 0 ? "Casual" : st.indexOf("Sick") === 0 ? "Sick" : st; }
    const repDay = v => Number.isInteger(v) ? String(v) : String(+v.toFixed(2));

    function buildTeacherReport(t) {
      const d = PdfDoc("Teacher Performance Report - " + t.name), now = new Date();
      d.generated = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
      const bio = t.bio || {}, obs = t.observations || [], lvl = s => String(s || "").split(" (")[0];
      // title block
      d.logoBox = { x: d.M, y: d.M, w: 52, h: 60 };
      d.text(d.M + 66, d.M + 4, "TEACHER PERFORMANCE REPORT", 9, true, [0.05, 0.46, 0.42]);
      d.text(d.M + 66, d.M + 18, t.name, 17, true);
      d.text(d.M + 66, d.M + 40, t.campus + " campus  |  " + (t.staffType || "Teacher") + "  |  ID " + t.id, 9, false, [0.39, 0.45, 0.55]);
      d.text(d.M + 66, d.M + 53, "Prepared " + d.generated + "  |  iFeel - Nurturing minds, Saving lives", 8, false, [0.39, 0.45, 0.55]);
      d.y = d.M + 72;
      // 1 profile
      d.h1("1. Profile and biodata");
      d.kv([["Teacher ID", t.id], ["Campus", t.campus], ["Staff type", t.staffType], ["Position", t.roleNote], ["Subject", t.subject], ["Grade / class", t.grade], ["Assigned coach", t.coach], ["Academic year", t.academicYear], ["Date joined iFeel", t.joiningDate], ["Date of birth", bio.dob], ["Qualification", bio.qualification], ["Phone", bio.phone], ["Email", bio.email], ["CNIC", bio.cnic], ["Emergency contact", bio.emergency], ["Address", bio.address]], 3);
      // 2 performance summary
      d.h1("2. Performance summary");
      const ms = obs.map(o => computeObservationMetrics(o.ratings)), first = ms[0], lastM = ms[ms.length - 1];
      const fs = v => v === null || v === undefined ? "-" : v.toFixed(2) + " (" + scorePct(v) + "%)";
      if (!obs.length) d.para("No classroom observations have been recorded yet.");
      else {
        const gr = ms.length > 1 && first.overallAvg !== null && lastM.overallAvg !== null ? lastM.overallAvg - first.overallAvg : null;
        d.kv([["Observations", String(obs.length)], ["Baseline score", fs(first.overallAvg)], ["Latest score", fs(lastM.overallAvg)], ["Growth", gr === null ? "-" : (gr >= 0 ? "+" : "") + gr.toFixed(2) + " (" + (gr >= 0 ? "+" : "") + scorePct(gr) + " pts)"], ["Latest level", lastM.overallAvg === null ? "-" : lvl(getProficiencyLevel(lastM.overallAvg))], ["Latest observation", obs[obs.length - 1].date + " (" + obs[obs.length - 1].obsId + ")"]], 3);
        d.h2("Domain scores (weighted; Not Observed excluded)");
        d.table([{ h: "Domain", w: 200 }, { h: "Baseline", w: 70, align: "c" }, { h: "Latest", w: 70, align: "c" }, { h: "Change", w: 60, align: "c" }, { h: "Latest %", w: 130 }],
          DOMAINS.map(dm => { const b = first.domainAverages[dm.code], l = lastM.domainAverages[dm.code]; return [dm.name, b === null ? "-" : b.toFixed(2), l === null ? "-" : l.toFixed(2), b !== null && l !== null && ms.length > 1 ? (l - b >= 0 ? "+" : "") + (l - b).toFixed(2) : "-", l === null ? "-" : { bar: l / 3, label: scorePct(l) + "%" }]; }));
        const lr = obs[obs.length - 1].ratings, rated = TEACHER_ACTIONS.map(a => ({ a: a, sc: coordScore((lr[a.num] || {}).rating) })).filter(x => x.sc !== null);
        if (rated.length) {
          const hi = rated.slice().sort((x, y) => y.sc - x.sc).slice(0, 3), lo = rated.slice().sort((x, y) => x.sc - y.sc).slice(0, 3);
          d.table([{ h: "Strongest actions (latest observation)", w: 250 }, { h: "Level", w: 90 }, { h: "Focus areas (latest observation)", w: 250 }, { h: "Level", w: 90 }], hi.map((h, i) => [h.a.title, lvl(lr[h.a.num].rating), lo[i] ? lo[i].a.title : "", lo[i] ? lvl(lr[lo[i].a.num].rating) : ""]));
        }
      }
      // 3 observation records
      d.h1("3. Observation records");
      if (!obs.length) d.para("None recorded.");
      obs.forEach((o, i) => {
        const m = ms[i];
        d.ensure(60); d.h2(o.obsId + "  |  " + o.date + "  |  " + (o.type || "") + "  |  Overall " + fs(m.overallAvg) + (m.overallAvg !== null ? "  |  " + lvl(getProficiencyLevel(m.overallAvg)) : ""));
        d.kv([["Coach / observer", o.coach], ["Subject / grade", [o.subject, o.gradeSection].filter(Boolean).join(" / ")], ["Duration", o.duration ? o.duration + " min" : ""], ["Lesson topic", o.topic]], 2);
        const ratedRows = TEACHER_ACTIONS.filter(a => coordScore((o.ratings[a.num] || {}).rating) !== null);
        const dom = c => (DOMAINS.find(x => x.code === c) || {}).short || c;
        if (ratedRows.length) d.table([{ h: "#", w: 18 }, { h: "Domain", w: 62 }, { h: "Action", w: 118 }, { h: "Level", w: 56 }, { h: "Score", w: 28, align: "c" }, { h: "Evidence and examples", w: 233 }],
          ratedRows.map(a => { const r = o.ratings[a.num]; return [String(a.num), dom(a.domainCode), a.title + (ACTION_WEIGHTS[a.num] || MERGED_ACTIONS.nums.indexOf(a.num) >= 0 ? " (x2)" : ""), lvl(r.rating), String(coordScore(r.rating)), [r.evidence, r.examples].filter(Boolean).join(" | ")]; }), { size: 7 });
        const unr = TEACHER_ACTIONS.length - ratedRows.length; if (unr) d.para(unr + " of " + TEACHER_ACTIONS.length + " actions were not observed in this visit.", 7.5, [0.39, 0.45, 0.55]);
        if (o.strengths) d.para("Strengths: " + o.strengths, 8);
        if (o.improvements) d.para("Areas to improve: " + o.improvements, 8);
        if (o.comments) d.para("Comments: " + o.comments, 8);
        d.gap(4);
      });
      // 4 coordinator observations
      if (isCoordinator(t)) {
        d.h1("4. Coordinator observation tracker");
        const co = t.coordObs || [];
        if (!co.length) d.para("No coordinator observations recorded yet.");
        co.forEach(ob => { const a = coordAvg(ob); d.h2(ob.id + "  |  " + ob.date + "  |  Observer " + (ob.observer || "-") + "  |  " + (a === null ? "-" : fs(a)));
          d.table([{ h: "Area", w: 240 }, { h: "Rating", w: 80 }, { h: "Evidence / note", w: 270 }], COORD_AREAS.map(ar => { const r = ob.ratings[ar[0]] || {}; return [ar[1], lvl(r.rating || "Not Observed"), r.note || ""]; }), { size: 7 });
          if (ob.strengths) d.para("Strengths: " + ob.strengths, 8); if (ob.improvements) d.para("Areas to improve: " + ob.improvements, 8); });
      }
      // coaching plans
      d.h1((isCoordinator(t) ? "5" : "4") + ". Coaching and development plans");
      const plans = t.coachingPlans || [];
      if (!plans.length) d.para("No coaching plans recorded."); else d.table([{ h: "Action", w: 130 }, { h: "Steps", w: 280 }, { h: "Due", w: 60 }, { h: "Status", w: 60 }], plans.map(p => [((TEACHER_ACTIONS.find(a => a.num === p.actionNum) || {}).title) || ("Action " + p.actionNum), p.steps, p.dueDate, p.status]));
      // training
      d.h1((isCoordinator(t) ? "6" : "5") + ". Training record");
      const trs = teacherTrainings(t);
      if (!trs.length) d.para("Not enrolled in any training."); else d.table([{ h: "Training", w: 200 }, { h: "Dates", w: 110 }, { h: "Facilitator", w: 150 }, { h: "Status", w: 70 }], trs.map(x => [x.w.title, x.w.dates, x.w.facilitator, x.status]));
      // attendance
      d.h1((isCoordinator(t) ? "7" : "6") + ". Attendance record");
      const recs = Object.keys(appState.attendance || {}).sort().map(k => ({ k: k, r: appState.attendance[k][t.id] })).filter(x => x.r && (x.r.status || x.r.note));
      if (!recs.length) d.para("No attendance has been marked yet.");
      else {
        const months = Array.from(new Set(recs.map(x => x.k.slice(0, 7)))), LV = ["Casual", "Sick", "Paper Leave", "Maternity Leave", "Annual Leave", "Uninformed Leave"];
        const rows = months.map(ym => {
          const y = +ym.slice(0, 4), mo = +ym.slice(5, 7); let open = 0; for (let dd = 1; dd <= new Date(y, mo, 0).getDate(); dd++) if (repOpenDay(t.campus, ym + "-" + String(dd).padStart(2, "0"))) open++;
          const c = {}; let att = 0; recs.filter(x => x.k.indexOf(ym) === 0 && x.r.status).forEach(x => { const g = repGroup(x.r.status), w = LEAVE_DAYS[x.r.status]; c[g] = (c[g] || 0) + (w === undefined ? 1 : w); att += attendedCredit(x.r.status); });
          const leave = LV.reduce((a, g) => a + (c[g] || 0), 0);
          return [ym, String(open), repDay(c.Present || 0), repDay(c.Late || 0), repDay(c.Casual || 0), repDay(c.Sick || 0), repDay((c["Paper Leave"] || 0) + (c["Maternity Leave"] || 0) + (c["Annual Leave"] || 0)), repDay(c["Uninformed Leave"] || 0), repDay(leave), open ? Math.min(100, Math.round(att / open * 100)) + "%" : "-"];
        });
        d.table([{ h: "Month", w: 50 }, { h: "Open days", w: 48, align: "c" }, { h: "Present", w: 44, align: "c" }, { h: "Late", w: 36, align: "c" }, { h: "Casual", w: 44, align: "c" }, { h: "Sick", w: 36, align: "c" }, { h: "Other leave", w: 56, align: "c" }, { h: "Uninformed", w: 56, align: "c" }, { h: "Total leave", w: 54, align: "c" }, { h: "Attendance", w: 56, align: "c" }], rows);
        d.para("Leave is counted in days: Short = 0.25, Half = 0.5, Short Half = 0.75. Attendance % = days attended / open days.", 7, [0.39, 0.45, 0.55]);
        const log = recs.filter(x => x.r.status && x.r.status !== "Present" || x.r.note);
        if (log.length) { d.h2("Leave, late and note log"); d.table([{ h: "Date", w: 70 }, { h: "Status", w: 130 }, { h: "Note", w: 390 }], log.map(x => [x.k, x.r.status || "-", x.r.note || ""])); }
      }
      // conduct
      d.h1((isCoordinator(t) ? "8" : "7") + ". Conduct, HR and remarks");
      const hr = t.hrNotes || [];
      if (!hr.length) d.para("No conduct entries recorded."); else d.table([{ h: "Date", w: 60 }, { h: "Type", w: 150 }, { h: "Added by", w: 110 }, { h: "Remarks", w: 270 }], hr.map(n => [n.date, n.type, n.by + " (" + n.role + ")", n.remarks || ""]));
      if (t.generalRemarks) { d.h2("General remarks"); d.para(t.generalRemarks, 8.5); }
      return d.build();
    }
    async function downloadTeacherReport(tid) {
      const t = appState.teachers.find(x => x.id === (tid || appState.selectedTeacherId)); if (!t) return;
      try {
        const bytes = buildTeacherReport(t), safe = t.name.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
        const ok = await saveFile("iFeel_Report_" + safe + "_" + new Date().toISOString().slice(0, 10) + ".pdf", bytes, "application/pdf");
        if (ok) showToast("Report for " + t.name + " is ready.");
      } catch (e) { console.error(e); showToast("Could not build the report: " + (e && e.message ? e.message : e), "warning"); }
    }

    function createInitialDatasetWithImport() {
      const d = createInitialDatasetRaw();
      stripDemo(d.teachers); importBaselines(d.teachers); ensureStaffTypes(d.teachers);
      return d;
    }

    function loadState() {
      const raw = safeGetStorage(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.teachers) && parsed.teachers.length > 0) {
            appState.teachers = parsed.teachers;
            appState.workshops = parsed.workshops || createInitialDatasetWithImport().workshops;
            appState.attendance = parsed.attendance || {};
            appState.dayFlags = parsed.dayFlags || {};
            appState.coaches = parsed.coaches || [];
          } else {
            const init = createInitialDatasetWithImport();
            appState.teachers = init.teachers;
            appState.workshops = init.workshops;
            saveState();
          }
        } catch (err) {
          const init = createInitialDatasetWithImport();
          appState.teachers = init.teachers;
          appState.workshops = init.workshops;
          saveState();
        }
      } else {
        const init = createInitialDatasetWithImport();
        appState.teachers = init.teachers;
        appState.workshops = init.workshops;
        saveState();
      }

      try { stripDemo(appState.teachers); importBaselines(appState.teachers); appState.coaches = normalizeCoachNames(appState.teachers, appState.coaches); ensureStaffTypes(appState.teachers); syncTrainingFields(); saveState(); } catch (e) { console.warn("Baseline import skipped", e); }

      if (!appState.selectedTeacherId && appState.teachers.length > 0) {
        const firstObserved = appState.teachers.find(t => t.observations.length > 0);
        appState.selectedTeacherId = firstObserved ? firstObserved.id : appState.teachers[0].id;
      }
    }

    function saveState() {
      safeSetStorage(STORAGE_KEY, JSON.stringify({
        teachers: appState.teachers,
        workshops: appState.workshops,
        attendance: appState.attendance,
        dayFlags: appState.dayFlags,
        coaches: appState.coaches
      }));
      const countEl = document.getElementById("sidebar-teacher-count");
      if (countEl) countEl.textContent = appState.teachers.length;
      const stampEl = document.getElementById("obs-total-stamp");
      if (stampEl) { const n = appState.teachers.reduce((a, t) => a + (t.observations || []).length, 0); stampEl.textContent = n + " observation record" + (n === 1 ? "" : "s"); }
    }

    // 8. TOASTS & CUSTOM CONFIRMATION MODAL
    function showToast(message, type = "success") {
      const container = document.getElementById("toast-container");
      const toast = document.createElement("div");
      const styles = type === "success" ? "bg-slate-900 text-white border-emerald-500/40" :
                     type === "warning" ? "bg-amber-600 text-white border-amber-700" :
                     "bg-indigo-600 text-white border-indigo-700";
      toast.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-xl text-xs font-semibold flex items-center justify-between gap-3 transition-all duration-300 ${styles}`;
      toast.innerHTML = `<span>${message}</span>`;
      container.appendChild(toast);
      setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-2");
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    function showConfirmModal(title, body, onConfirm) {
      const modal = document.getElementById("confirm-modal");
      document.getElementById("confirm-modal-title").textContent = title;
      document.getElementById("confirm-modal-body").textContent = body;
      modal.classList.remove("hidden");
      modal.classList.add("flex");

      const okBtn = document.getElementById("confirm-modal-ok");
      const cancelBtn = document.getElementById("confirm-modal-cancel");

      const cleanup = () => {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
        okBtn.onclick = null;
        cancelBtn.onclick = null;
      };

      cancelBtn.onclick = cleanup;
      okBtn.onclick = () => {
        cleanup();
        onConfirm();
      };
    }

    function confirmResetSample() {
      showConfirmModal(
        "Reset Sample Data (108 Teachers)?",
        "This will restore the complete 108-teacher iFeel database and realistic sample observations across all 15 campuses.",
        () => {
          const init = createInitialDatasetWithImport();
          appState.teachers = init.teachers;
          appState.workshops = init.workshops;
          appState.coaches = normalizeCoachNames(appState.teachers, appState.coaches);
          const firstObs = appState.teachers.find(t => t.observations.length > 0);
          appState.selectedTeacherId = firstObs ? firstObs.id : appState.teachers[0].id;
          saveState();
          populateAllDropdowns();
          renderCoachPanel();
          switchTab("onboarding");
          showToast("108-teacher iFeel database and sample observations restored.");
        }
      );
    }

    // 9. CSV & JSON EXPORTS
    function exportJSON() {
      saveFile(`iFeel_37Action_Observations_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({
        exportedAt: new Date().toISOString(),
        rubricScope: "iFeel 8 Domains / 37 Teacher Actions",
        teachers: appState.teachers,
        workshops: appState.workshops,
        attendance: appState.attendance,
        dayFlags: appState.dayFlags,
        coaches: appState.coaches
      }, null, 2), "application/json").then(ok => { if (ok) showToast("JSON data backup downloaded."); });
    }

    function exportCSV() {
      const headers = [
        "Teacher ID", "Teacher Name", "Campus", "Role/Note", "Staff Type", "Subject", "Grade", "Coach",
        "Observation ID", "Date", "Type", "Topic",
        "Domain A", "Domain B", "Domain C", "Domain D", "Domain E", "Domain F", "Domain G", "Domain H",
        "Overall Score", "Overall %", "Proficiency Level", "Training Status"
      ];
      const rows = [headers.join(",")];

      appState.teachers.forEach(t => {
        if (!t.observations || t.observations.length === 0) {
          rows.push([
            t.id, `"${t.name}"`, `"${t.campus}"`, `"${t.roleNote}"`, `"${t.staffType}"`, `"${t.subject}"`, `"${t.grade}"`, `"${t.coach}"`,
            "None", "", "", "", "", "", "", "", "", "", "", "", "", "", "Unobserved", t.trainingStatus
          ].join(","));
        } else {
          t.observations.forEach(obs => {
            const m = computeObservationMetrics(obs.ratings);
            const dVals = DOMAINS.map(d => m.domainAverages[d.code] !== null ? m.domainAverages[d.code].toFixed(2) : "");
            rows.push([
              t.id, `"${t.name}"`, `"${t.campus}"`, `"${t.roleNote}"`, `"${t.staffType}"`, `"${t.subject}"`, `"${t.grade}"`, `"${obs.coach || t.coach}"`,
              obs.obsId, obs.date, obs.type, `"${obs.topic}"`,
              ...dVals,
              m.overallAvg !== null ? m.overallAvg.toFixed(2) : "",
              m.overallAvg !== null ? scorePct(m.overallAvg) + "%" : "",
              `"${m.proficiencyLevel}"`,
              t.trainingStatus
            ].join(","));
          });
        }
      });

      saveFile(`iFeel_Observations_Report_${new Date().toISOString().slice(0, 10)}.csv`, "\uFEFF" + rows.join("\n"), "text/csv;charset=utf-8;").then(ok => { if (ok) showToast("CSV observation report exported."); });
    }

    // 10. NAVIGATION & SHARED DROPDOWN POPULATORS
    try {
      Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
      Chart.defaults.font.size = 12;
      Chart.defaults.color = "#475569";
      Chart.defaults.borderColor = "#E2E8F0";
      Chart.defaults.elements.bar.borderRadius = 6;
      Chart.defaults.plugins.legend.labels.usePointStyle = true;
      Chart.defaults.plugins.legend.labels.boxWidth = 8;
      Object.assign(Chart.defaults.plugins.tooltip, { backgroundColor: "#0F172A", padding: 10, cornerRadius: 8, titleFont: { weight: "700" }, boxPadding: 4 });
      Chart.defaults.plugins.tooltip.callbacks.label = function (ctx) {
        const t = ctx.chart.config.type, name = ctx.dataset.label ? ctx.dataset.label + ": " : (ctx.label ? ctx.label + ": " : "");
        const v = ctx.chart.options.indexAxis === "y" ? ctx.parsed.x : ctx.parsed.y;
        if (t === "doughnut" || t === "pie" || typeof v !== "number") return name + ctx.formattedValue;
        return name + v.toFixed(2) + " (" + Math.round(v / 3 * 100) + "%)";
      };
    } catch (e) { console.warn("Chart defaults skipped", e); }

    // Header height -> CSS var (keeps sticky score bar clear of the header)
    function syncHeaderHeight() {
      try {
        const h = document.getElementById("gsites-header");
        const sticky = h && getComputedStyle(h).position === "sticky";
        document.documentElement.style.setProperty("--hdr-h", sticky ? h.offsetHeight + "px" : "0px");
      } catch (e) {}
    }
    window.addEventListener("resize", syncHeaderHeight);
    window.addEventListener("load", () => { syncHeaderHeight(); const a = document.getElementById("brand-logo"), b = document.getElementById("print-logo"); if (a && b) b.src = a.src; try { const ab = document.getElementById("auto-advance-btn"); if (ab) ab.textContent = "Auto-advance: " + (localStorage.getItem("ifeel_auto_advance") === "1" ? "On" : "Off"); } catch (e) {} });

    function switchTab(tabId) {
      document.querySelectorAll(".view-section").forEach(sec => sec.classList.add("hidden"));
      const target = document.getElementById(`view-${tabId}`);
      if (target) target.classList.remove("hidden");

      document.querySelectorAll(".nav-btn").forEach(btn => {
        if (btn.dataset.tab === tabId) {
          btn.classList.add("bg-teal-700", "text-white", "shadow-2xs");
          btn.classList.remove("text-slate-600", "hover:bg-slate-100", "hover:text-slate-900");
        } else {
          btn.classList.remove("bg-teal-700", "text-white", "shadow-2xs");
          btn.classList.add("text-slate-600", "hover:bg-slate-100", "hover:text-slate-900");
        }
      });

      if (tabId === "onboarding") renderOnboardingDirectory();
      if (tabId === "observe") renderObservationInterface();
      if (tabId === "all-teachers") renderAllTeachersDashboard();
      if (tabId === "single-teacher") renderSingleTeacherDashboard();
      if (tabId === "school-dashboard") renderSchoolDashboard();
      if (tabId === "training") renderTrainingTracker();
      if (tabId === "rubric-ref") renderRubricReference();
    }

    function navigateToObserveTeacher(teacherId, startNew = true) {
      appState.selectedTeacherId = teacherId;
      switchTab("observe");
      if (startNew) {
        startNewObservationForSelectedTeacher();
      }
    }

    function navigateToSingleTeacher(teacherId) {
      appState.selectedTeacherId = teacherId;
      switchTab("single-teacher");
    }

    function populateTeacherDropdownGrouped(selectEl, selectedId) {
      if (!selectEl) return;
      selectEl.innerHTML = IFEEL_CAMPUSES.map(campus => {
        const campusTeachers = appState.teachers.filter(t => t.campus === campus);
        if (campusTeachers.length === 0) return "";
        return `
          <optgroup label="Campus: ${campus} (${campusTeachers.length})">
            ${campusTeachers.map(t => `<option value="${t.id}" ${t.id === selectedId ? "selected" : ""}>${t.name} [${t.observations.length} obs]</option>`).join("")}
          </optgroup>
        `;
      }).join("");
    }

    function populateAllDropdowns() {
      const campusSelectIds = ["t-campus", "dir-campus-filter", "filter-at-campus", "campus-drilldown-select", "tr-filter-campus"];
      campusSelectIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const includeAll = id !== "t-campus" && id !== "campus-drilldown-select";
        el.innerHTML = includeAll ? `<option value="ALL">All 15 Campuses</option>` : "";
        IFEEL_CAMPUSES.forEach(c => {
          const opt = document.createElement("option");
          opt.value = c;
          opt.textContent = c;
          el.appendChild(opt);
        });
      });
      document.getElementById("campus-drilldown-select").value = appState.selectedDrilldownCampus;
      document.getElementById("sidebar-teacher-count").textContent = appState.teachers.length;
    }

    // 11. VIEW 1: TEACHER ONBOARDING & DIRECTORY
    function initOnboardingView() {
      document.getElementById("t-joining").value = new Date().toISOString().slice(0, 10);

      document.getElementById("teacher-onboarding-form").addEventListener("submit", e => {
        e.preventDefault();
        const name = document.getElementById("t-name").value.trim();
        const campus = document.getElementById("t-campus").value;
        const year = document.getElementById("t-year").value.trim() || "2026";
        const subject = document.getElementById("t-subject").value.trim();
        const grade = document.getElementById("t-grade").value.trim();
        const coach = document.getElementById("t-coach").value.trim();
        const joiningDate = document.getElementById("t-joining").value;
        const staffType = document.getElementById("t-stafftype").value;

        if (!name || !campus || !subject || !grade || !coach) return;

        const nextId = `TCH-${1001 + appState.teachers.length}`;
        const newTeacher = {
          id: nextId,
          name,
          campus,
          roleNote: staffType === "Teacher" ? "Classroom Teacher" : "Campus Coordinator",
          staffType,
          subject,
          grade,
          coach,
          joiningDate,
          academicYear: year,
          workshopId: "",
          trainingStatus: "Not Enrolled",
          observations: [],
          coachingPlans: []
        };

        appState.teachers.unshift(newTeacher);
        appState.selectedTeacherId = newTeacher.id;
        saveState();

        document.getElementById("t-name").value = "";
        document.getElementById("t-subject").value = "";
        document.getElementById("t-grade").value = "";

        const banner = document.getElementById("onboarding-success-banner");
        document.getElementById("banner-teacher-title").textContent = `${newTeacher.name} (${newTeacher.id}) · Campus ${newTeacher.campus}`;
        document.getElementById("banner-teacher-desc").textContent = `Teacher profile & observation ledger created. Ready for baseline observation.`;
        document.getElementById("banner-log-obs-btn").onclick = () => navigateToObserveTeacher(newTeacher.id, true);
        banner.classList.remove("hidden");

        renderOnboardingDirectory();
        showToast(`Added ${newTeacher.name} to ${newTeacher.campus} campus!`);
      });

      document.getElementById("dir-search").addEventListener("input", renderOnboardingDirectory);
      document.getElementById("dir-campus-filter").addEventListener("change", renderOnboardingDirectory);
      document.getElementById("dir-status-filter").addEventListener("change", renderOnboardingDirectory);
      document.getElementById("dir-type-filter").addEventListener("change", renderOnboardingDirectory);
    }

    function renderOnboardingDirectory() {
      const observedCount = appState.teachers.filter(t => t.observations.length > 0).length;
      document.getElementById("dir-stat-total").textContent = appState.teachers.length;
      document.getElementById("dir-stat-observed").textContent = observedCount;

      const search = (document.getElementById("dir-search").value || "").toLowerCase();
      const campusFilter = document.getElementById("dir-campus-filter").value;
      const statusFilter = document.getElementById("dir-status-filter").value;
      const typeFilter = document.getElementById("dir-type-filter").value;

      const filtered = appState.teachers.filter(t => {
        if (search && !t.name.toLowerCase().includes(search) && !t.id.toLowerCase().includes(search) && !t.subject.toLowerCase().includes(search)) return false;
        if (campusFilter !== "ALL" && t.campus !== campusFilter) return false;
        if (typeFilter !== "ALL" && t.staffType !== typeFilter) return false;
        if (statusFilter === "OBSERVED" && t.observations.length === 0) return false;
        if (statusFilter === "PENDING" && t.observations.length > 0) return false;
        return true;
      });

      document.getElementById("dir-showing-label").textContent = `Showing ${filtered.length} of ${appState.teachers.length} teachers`;

      const tbody = document.getElementById("directory-table-body");
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">No teachers match your search criteria.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map(t => {
        const obsCount = t.observations.length;
        const latestObs = obsCount > 0 ? t.observations[obsCount - 1] : null;
        const metrics = latestObs ? computeObservationMetrics(latestObs.ratings) : null;
        const scoreStr = metrics && metrics.overallAvg !== null ? fmtScore(metrics.overallAvg) : "—";
        const trackerBadge = obsCount > 0
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">Active (${obsCount} Obs)</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 font-medium text-[11px]">Ready for OBS-01</span>`;

        return `
          <tr class="hover:bg-slate-50/90 transition">
            <td class="py-3 px-4">
              <div class="font-bold text-slate-900">${t.name}</div>
              <div class="text-[11px] text-slate-500 font-mono">${t.id} · ${t.roleNote}</div>
              <div class="mt-1">${staffSelectHtml(t, "px-2 py-1 rounded-md border text-[11px] font-semibold " + staffTone(t))}</div>
            </td>
            <td class="py-3 px-4">
              <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">${t.campus}</span>
            </td>
            <td class="py-3 px-4 text-slate-700">${t.subject} <span class="text-slate-400">(${t.grade})</span></td>
            <td class="py-3 px-4">${trackerBadge}</td>
            <td class="py-3 px-4 text-center font-bold text-slate-900">${obsCount}</td>
            <td class="py-3 px-4 font-mono font-bold text-slate-900">${scoreStr}</td>
            <td class="py-3 px-4 text-right whitespace-nowrap space-x-1">
              <button onclick="navigateToObserveTeacher('${t.id}', true)" class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 transition">Observe</button>
              <button onclick="navigateToSingleTeacher('${t.id}')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition">View Profile</button>
              <button onclick="downloadTeacherReport('${t.id}')" class="px-2.5 py-1.5 rounded-lg border border-teal-300 bg-teal-50 text-teal-800 font-semibold hover:bg-teal-100 transition" title="Download full PDF report">Report</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    // 12. VIEW 2: COACH OBSERVATION RUBRIC (37 ACTIONS)
    function renderObservationInterface() {
      const sel = document.getElementById("obs-teacher-select");
      populateTeacherDropdownGrouped(sel, appState.selectedTeacherId);

      sel.onchange = () => {
        appState.selectedTeacherId = sel.value;
        startNewObservationForSelectedTeacher();
      };

      const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId) || appState.teachers[0];
      appState.selectedTeacherId = teacher.id;

      document.getElementById("obs-selected-name").textContent = teacher.name;
      document.getElementById("obs-selected-id").textContent = teacher.id;
      document.getElementById("obs-selected-campus").textContent = `Campus: ${teacher.campus}`;
      document.getElementById("obs-selected-meta").textContent = `${teacher.roleNote} · Subject: ${teacher.subject} · Grade: ${teacher.grade} · Coach: ${teacher.coach}`;

      const nextNum = String(teacher.observations.length + 1).padStart(2, "0");
      document.getElementById("btn-new-obs-label").textContent = `+ Start New Observation (OBS-${nextNum})`;

      if (appState.editingObsIndex !== null && !teacher.observations[appState.editingObsIndex]) {
        appState.editingObsIndex = null;
      }

      renderObservationHistoryTabs(teacher);
      renderRubricActionCards();
      recalculateLiveSummary();
    }

    function renderObservationHistoryTabs(teacher) {
      const container = document.getElementById("obs-history-tabs");
      const nextNum = String(teacher.observations.length + 1).padStart(2, "0");

      const existing = teacher.observations.map((obs, idx) => {
        const m = computeObservationMetrics(obs.ratings);
        const isActive = appState.editingObsIndex === idx;
        return `
          <button type="button" onclick="loadExistingObservation(${idx})" class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition flex items-center gap-2 ${isActive ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">
            <span>${obs.obsId}</span>
            <span class="opacity-75">(${obs.date})</span>
            <span class="px-1.5 py-0.5 rounded text-[11px] font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-white border border-slate-200 text-slate-900'}">${fmtScore(m.overallAvg, 'N/O')}</span>
          </button>
        `;
      }).join("");

      const isNewActive = appState.editingObsIndex === null;
      const newBtn = `
        <button type="button" onclick="startNewObservationForSelectedTeacher()" class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${isNewActive ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'}">
          + OBS-${nextNum} (New)
        </button>
      `;

      container.innerHTML = existing + newBtn;
    }

    function startNewObservationForSelectedTeacher() {
      const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId);
      if (!teacher) return;

      appState.editingObsIndex = null;
      const nextNum = String(teacher.observations.length + 1).padStart(2, "0");

      document.getElementById("obs-form-mode-title").textContent = `Observation Metadata · OBS-${nextNum}`;
      const badge = document.getElementById("obs-editing-badge");
      badge.textContent = "New Record";
      badge.className = "px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200";
      document.getElementById("save-obs-btn-text").textContent = `Save OBS-${nextNum}`;

      document.getElementById("obs-date").value = new Date().toISOString().slice(0, 10);
      document.getElementById("obs-type").value = teacher.observations.length === 0 ? "Baseline" : "Regular";
      setCoachValue("obs-coach", teacher.coach);
      document.getElementById("obs-duration").value = 40;
      document.getElementById("obs-subject").value = teacher.subject;
      document.getElementById("obs-grade-section").value = teacher.grade;
      document.getElementById("obs-topic").value = "";
      document.getElementById("obs-strengths").value = "";
      document.getElementById("obs-improvements").value = "";
      document.getElementById("obs-comments").value = "";

      appState.draftRatings = {};
      TEACHER_ACTIONS.forEach(a => {
        appState.draftRatings[a.num] = { rating: "Not Observed", evidence: "", examples: "" };
      });

      renderObservationHistoryTabs(teacher);
      renderRubricActionCards();
      recalculateLiveSummary();
    }

    function loadExistingObservation(idx) {
      const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId);
      if (!teacher || !teacher.observations[idx]) return;

      appState.editingObsIndex = idx;
      const obs = teacher.observations[idx];

      document.getElementById("obs-form-mode-title").textContent = `Review / Edit · ${obs.obsId}`;
      const badge = document.getElementById("obs-editing-badge");
      badge.textContent = `Saved ${obs.obsId}`;
      badge.className = "px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200";
      document.getElementById("save-obs-btn-text").textContent = `Update ${obs.obsId}`;

      document.getElementById("obs-date").value = obs.date;
      document.getElementById("obs-type").value = obs.type;
      setCoachValue("obs-coach", obs.coach);
      document.getElementById("obs-duration").value = obs.duration || 40;
      document.getElementById("obs-subject").value = obs.subject || teacher.subject;
      document.getElementById("obs-grade-section").value = obs.gradeSection || teacher.grade;
      document.getElementById("obs-topic").value = obs.topic || "";
      document.getElementById("obs-strengths").value = obs.strengths || "";
      document.getElementById("obs-improvements").value = obs.improvements || "";
      document.getElementById("obs-comments").value = obs.comments || "";

      appState.draftRatings = JSON.parse(JSON.stringify(obs.ratings || {}));
      TEACHER_ACTIONS.forEach(a => {
        if (!appState.draftRatings[a.num]) {
          appState.draftRatings[a.num] = { rating: "Not Observed", evidence: "", examples: "" };
        }
      });

      renderObservationHistoryTabs(teacher);
      renderRubricActionCards();
      recalculateLiveSummary();
    }

    function escapeHtml(str) {
      if (!str) return "";
      return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function renderRubricActionCards() {
      const container = document.getElementById("rubric-actions-container");
      const levelsOrder = [
        "Novice",
        "Inadequate",
        "Average (Beginner Proficiency)",
        "Good (Advanced Proficiency)",
        "Excellent (Exemplary)"
      ];

      container.innerHTML = DOMAINS.map(dom => {
        const actions = TEACHER_ACTIONS.filter(a => a.domainCode === dom.code);
        return `
          <div class="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <h4 class="font-bold text-sm tracking-wide">${dom.name}</h4>
              <span class="px-2.5 py-0.5 rounded bg-slate-800 text-emerald-400 text-xs font-semibold border border-slate-700">Actions ${actions[0].num}–${actions[actions.length - 1].num}</span>
            </div>

            <div class="divide-y divide-slate-200">
              ${actions.map(action => {
                const current = appState.draftRatings[action.num] || { rating: "Not Observed", evidence: "", examples: "" };
                const activeDescriptor = current.rating !== "Not Observed" ? action.descriptors[current.rating] : "";

                return `
                  <div class="p-4 sm:p-5 space-y-3 ${current.rating === 'Not Observed' ? 'rubric-unrated' : ''}" id="rubric-action-${action.num}">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div class="flex items-start gap-2.5">
                        <span class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs shrink-0 mt-0.5">${action.num}</span>
                        <div>
                          <h5 class="font-bold text-slate-900 text-sm">${action.title}${actionWeightBadge(action.num)}</h5>
                          <button type="button" onclick="toggleDescriptorDrawer(${action.num})" class="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 mt-0.5 inline-flex items-center gap-1">
                            <span>View 5-Level Rubric Descriptors</span>
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                          </button>
                        </div>
                      </div>

                      <!-- Quick Rate (one-tap) -->
                      <div class="shrink-0 quick-rate" role="group" aria-label="Rate action ${action.num}">
                        ${RATING_OPTIONS.map(opt => {
                          const short = {"Not Observed":"N/O","Novice":"Novice","Inadequate":"Inadeq.","Average (Beginner Proficiency)":"Average","Good (Advanced Proficiency)":"Good","Excellent (Exemplary)":"Excellent"}[opt.label] || opt.label;
                          const on = current.rating === opt.label;
                          return `<button type="button" title="${opt.label}${opt.score !== null && opt.score !== undefined ? ' (' + opt.score + ')' : ''}" aria-pressed="${on}" onclick="setActionRating(${action.num}, '${opt.label}')" class="${on ? 'qr-on ' + (opt.label === 'Not Observed' ? 'bg-slate-100 text-slate-700' : getProficiencyBadgeClass(opt.label)) : ''}">${short}</button>`;
                        }).join("")}
                      </div>
                    </div>
                    </div>

                    <!-- Selected Level Behavioural Descriptor Banner -->
                    ${activeDescriptor ? `
                      <div class="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                        <strong class="text-slate-900">${current.rating}:</strong> ${activeDescriptor}
                      </div>
                    ` : ""}

                    <!-- Collapsible 5-Level Rubric Descriptors Panel -->
                    <div id="desc-drawer-${action.num}" class="desc-drawer hidden grid grid-cols-1 md:grid-cols-5 gap-2 pt-1">
                      ${levelsOrder.map((lvl, lIdx) => {
                        const sc = lIdx <= 1 ? 0 : lIdx - 1;
                        const isSelected = current.rating === lvl;
                        return `
                          <div onclick="setActionRating(${action.num}, '${lvl}')" class="cursor-pointer p-2.5 rounded-lg border text-[11px] transition ${isSelected ? 'bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400' : 'bg-white border-slate-200 hover:bg-slate-50'}">
                            <div class="font-bold text-slate-900 mb-1">${lvl} (${sc})</div>
                            <p class="text-slate-600 leading-snug">${action.descriptors[lvl]}</p>
                          </div>
                        `;
                      }).join("")}
                    </div>

                    <!-- Evidence Observed & Specific Examples -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label class="block text-[11px] font-semibold text-slate-500 mb-1">Evidence Observed</label>
                        <input type="text" value="${escapeHtml(current.evidence)}" onchange="updateActionField(${action.num}, 'evidence', this.value)" placeholder="Observable evidence during class..." class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-600" />
                      </div>
                      <div>
                        <label class="block text-[11px] font-semibold text-slate-500 mb-1">Specific Examples</label>
                        <input type="text" value="${escapeHtml(current.examples)}" onchange="updateActionField(${action.num}, 'examples', this.value)" placeholder="Teacher quotes, student responses, tasks..." class="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-600" />
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("");
    }

    function toggleDescriptorDrawer(num) {
      const el = document.getElementById(`desc-drawer-${num}`);
      if (el) el.classList.toggle("hidden");
    }

    function toggleAllDescriptors(expand) {
      document.querySelectorAll(".desc-drawer").forEach(el => {
        if (expand) el.classList.remove("hidden");
        else el.classList.add("hidden");
      });
    }

    function setActionRating(num, ratingLabel) {
      if (!appState.draftRatings[num]) {
        appState.draftRatings[num] = { rating: ratingLabel, evidence: "", examples: "" };
      } else {
        appState.draftRatings[num].rating = ratingLabel;
      }
      const openDrawers = Array.from(document.querySelectorAll(".desc-drawer:not(.hidden)")).map(el => el.id);
      renderRubricActionCards();
      openDrawers.forEach(id => { const el = document.getElementById(id); if (el) el.classList.remove("hidden"); });
      recalculateLiveSummary();
      let auto = false;
      try { auto = localStorage.getItem("ifeel_auto_advance") === "1"; } catch (e) {}
      if (auto && ratingLabel !== "Not Observed") jumpNextUnrated(num);
    }

    function jumpNextUnrated(afterNum) {
      const start = afterNum || 0;
      const order = TEACHER_ACTIONS.map(a => a.num);
      const pick = order.filter(n => n > start).concat(order.filter(n => n <= start))
        .find(n => !appState.draftRatings[n] || appState.draftRatings[n].rating === "Not Observed");
      if (pick === undefined || (afterNum && pick === afterNum)) { showToast && showToast("All 37 actions have a rating.", "success"); return; }
      const el = document.getElementById("rubric-action-" + pick);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function toggleAutoAdvance() {
      let on = false;
      try { on = localStorage.getItem("ifeel_auto_advance") === "1"; localStorage.setItem("ifeel_auto_advance", on ? "0" : "1"); } catch (e) {}
      const b = document.getElementById("auto-advance-btn");
      if (b) b.textContent = "Auto-advance: " + (on ? "Off" : "On");
    }

    function updateActionField(num, field, value) {
      if (!appState.draftRatings[num]) {
        appState.draftRatings[num] = { rating: "Not Observed", evidence: "", examples: "" };
      }
      appState.draftRatings[num][field] = value;
    }

    function recalculateLiveSummary() {
      const m = computeObservationMetrics(appState.draftRatings);

      document.getElementById("live-overall-score").textContent = m.overallAvg !== null ? fmtScore(m.overallAvg) : "0.00 (0%)";
      document.getElementById("live-proficiency-badge").textContent = m.proficiencyLevel;
      document.getElementById("live-rated-count").textContent = `${m.ratedCount} / 37`;
      document.getElementById("live-no-count").textContent = `${m.noCount}`;

      const domainPills = document.getElementById("live-domain-pills");
      domainPills.innerHTML = DOMAINS.map(d => {
        const val = m.domainAverages[d.code];
        return `
          <div class="px-2 py-1.5 rounded-lg bg-slate-800 border border-slate-700">
            <div class="text-[10px] text-slate-400 font-semibold truncate">${d.code.replace("Domain ", "Dom ")}</div>
            <div class="text-xs font-extrabold ${val !== null ? 'text-emerald-400' : 'text-slate-500'}">${val !== null ? val.toFixed(2) + '<span class="block text-[10px] font-semibold text-emerald-300/80">' + scorePct(val) + '%</span>' : "N/O"}</div>
          </div>
        `;
      }).join("");

      document.getElementById("summary-highest").textContent = m.highestAction
        ? `#${m.highestAction.num} ${m.highestAction.title} (${m.highestAction.score})`
        : "—";
      document.getElementById("summary-lowest").textContent = m.lowestAction
        ? `#${m.lowestAction.num} ${m.lowestAction.title} (${m.lowestAction.score})`
        : "—";
    }

    function saveCurrentObservation() {
      const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId);
      if (!teacher) return;

      const date = document.getElementById("obs-date").value;
      const type = document.getElementById("obs-type").value;
      const coach = document.getElementById("obs-coach").value.trim() || teacher.coach;
      const duration = parseInt(document.getElementById("obs-duration").value, 10) || 40;
      const subject = document.getElementById("obs-subject").value.trim() || teacher.subject;
      const gradeSection = document.getElementById("obs-grade-section").value.trim() || teacher.grade;
      const topic = document.getElementById("obs-topic").value.trim();
      const strengths = document.getElementById("obs-strengths").value.trim();
      const improvements = document.getElementById("obs-improvements").value.trim();
      const comments = document.getElementById("obs-comments").value.trim();

      if (!date || !topic) {
        showToast("Please enter Observation Date and Lesson Topic before saving.", "warning");
        return;
      }

      if (appState.editingObsIndex !== null) {
        const existing = teacher.observations[appState.editingObsIndex];
        teacher.observations[appState.editingObsIndex] = {
          ...existing,
          date, type, coach, duration, subject, gradeSection, topic,
          strengths, improvements, comments,
          ratings: JSON.parse(JSON.stringify(appState.draftRatings))
        };
        saveState();
        renderObservationInterface();
        showToast(`${existing.obsId} updated for ${teacher.name}.`);
      } else {
        const nextObsId = `OBS-${String(teacher.observations.length + 1).padStart(2, "0")}`;
        teacher.observations.push({
          obsId: nextObsId,
          date, type, coach, duration, subject, gradeSection, topic,
          strengths, improvements, comments,
          ratings: JSON.parse(JSON.stringify(appState.draftRatings))
        });
        appState.editingObsIndex = teacher.observations.length - 1;
        saveState();
        renderObservationInterface();
        showToast(`${nextObsId} saved to ${teacher.name}'s longitudinal record!`);
      }
    }

    // 13. VIEW 3: ALL TEACHERS DASHBOARD
    function renderAllTeachersDashboard() {
      const totalTeachers = appState.teachers.length;
      const observedTeachers = appState.teachers.filter(t => t.observations.length > 0);
      const totalObs = appState.teachers.reduce((sum, t) => sum + t.observations.length, 0);

      let latestScores = [];
      let improvedCount = 0;
      let multiObsCount = 0;

      const domainSums = {};
      const domainCounts = {};
      DOMAINS.forEach(d => { domainSums[d.code] = 0; domainCounts[d.code] = 0; });

      const levelCounts = {
        "Excellent (Exemplary)": 0,
        "Good (Advanced Proficiency)": 0,
        "Average (Beginner Proficiency)": 0,
        "Inadequate": 0,
        "Novice": 0
      };

      observedTeachers.forEach(t => {
        const baseM = computeObservationMetrics(t.observations[0].ratings);
        const latestM = computeObservationMetrics(t.observations[t.observations.length - 1].ratings);

        if (latestM.overallAvg !== null) {
          latestScores.push(latestM.overallAvg);
          if (levelCounts[latestM.proficiencyLevel] !== undefined) {
            levelCounts[latestM.proficiencyLevel]++;
          }
        }

        if (t.observations.length > 1 && baseM.overallAvg !== null && latestM.overallAvg !== null) {
          multiObsCount++;
          if (latestM.overallAvg > baseM.overallAvg) improvedCount++;
        }

        DOMAINS.forEach(d => {
          const val = latestM.domainAverages[d.code];
          if (val !== null) {
            domainSums[d.code] += val;
            domainCounts[d.code]++;
          }
        });
      });

      const netAvg = latestScores.length ? (latestScores.reduce((a, b) => a + b, 0) / latestScores.length) : null;
      const coveragePct = totalTeachers > 0 ? Math.round((observedTeachers.length / totalTeachers) * 100) : 0;
      const improvedPct = multiObsCount > 0 ? Math.round((improvedCount / multiObsCount) * 100) : 0;

      document.getElementById("kpi-total-teachers").textContent = totalTeachers;
      document.getElementById("kpi-observed-teachers").textContent = observedTeachers.length;
      document.getElementById("kpi-coverage-pct").textContent = `${coveragePct}% Network Coverage`;
      document.getElementById("kpi-total-obs").textContent = totalObs;
      document.getElementById("kpi-network-avg").textContent = fmtScore(netAvg);
      document.getElementById("kpi-network-level").textContent = getProficiencyLevel(netAvg);
      document.getElementById("kpi-improved-pct").textContent = `${improvedPct}%`;
      document.getElementById("kpi-improved-sub").textContent = `${improvedCount} of ${multiObsCount} multi-obs`;

      // Charts
      if (typeof Chart !== "undefined") {
        if (charts.allGrowth) charts.allGrowth.destroy();
        charts.allGrowth = new Chart(document.getElementById("chart-all-growth"), {
          type: "bar",
          data: {
            labels: observedTeachers.map(t => `${t.name.split(" ")[0]} (${t.campus})`),
            datasets: [
              {
                label: "Baseline Score",
                data: observedTeachers.map(t => {
                  const m = computeObservationMetrics(t.observations[0].ratings);
                  return m.overallAvg !== null ? Number(m.overallAvg.toFixed(2)) : 0;
                }),
                backgroundColor: "#94A3B8",
                borderRadius: 4
              },
              {
                label: "Latest Score",
                data: observedTeachers.map(t => {
                  const m = computeObservationMetrics(t.observations[t.observations.length - 1].ratings);
                  return m.overallAvg !== null ? Number(m.overallAvg.toFixed(2)) : 0;
                }),
                backgroundColor: "#059669",
                borderRadius: 4
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 3 } },
            plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } }
          }
        });

        if (charts.profDist) charts.profDist.destroy();
        charts.profDist = new Chart(document.getElementById("chart-prof-dist"), {
          type: "doughnut",
          data: {
            labels: ["Excellent", "Good", "Average", "Inadequate", "Novice"],
            datasets: [{
              data: [
                levelCounts["Excellent (Exemplary)"],
                levelCounts["Good (Advanced Proficiency)"],
                levelCounts["Average (Beginner Proficiency)"],
                levelCounts["Inadequate"],
                levelCounts["Novice"]
              ],
              backgroundColor: ["#4F46E5", "#059669", "#D97706", "#EA580C", "#E11D48"],
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }
          }
        });

        if (charts.domains8) charts.domains8.destroy();
        charts.domains8 = new Chart(document.getElementById("chart-8-domains"), {
          type: "bar",
          data: {
            labels: DOMAINS.map(d => d.short),
            datasets: [{
              label: "Mean Score (0–3)",
              data: DOMAINS.map(d => domainCounts[d.code] > 0 ? Number((domainSums[d.code] / domainCounts[d.code]).toFixed(2)) : 0),
              backgroundColor: "#0F172A",
              borderRadius: 5
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 3 } },
            plugins: { legend: { display: false } }
          }
        });
      }

      renderAllTeachersTable();
    }

    function renderAllTeachersTable() {
      const search = (document.getElementById("filter-at-search").value || "").toLowerCase();
      const campus = document.getElementById("filter-at-campus").value;
      const level = document.getElementById("filter-at-level").value;
      const obsStatus = document.getElementById("filter-at-obs-status").value;
      const sortBy = document.getElementById("filter-at-sort").value;

      let enriched = appState.teachers.map(t => {
        const obsCount = t.observations.length;
        const baseM = obsCount > 0 ? computeObservationMetrics(t.observations[0].ratings) : null;
        const latestM = obsCount > 0 ? computeObservationMetrics(t.observations[obsCount - 1].ratings) : null;
        const baseScore = baseM && baseM.overallAvg !== null ? baseM.overallAvg : null;
        const latestScore = latestM && latestM.overallAvg !== null ? latestM.overallAvg : null;
        const growth = (baseScore !== null && latestScore !== null && obsCount > 1) ? (latestScore - baseScore) : null;
        const profLevel = latestM ? latestM.proficiencyLevel : "Unobserved";
        return { teacher: t, obsCount, baseScore, latestScore, growth, profLevel };
      });

      enriched = enriched.filter(item => {
        if (search && !item.teacher.name.toLowerCase().includes(search) && !item.teacher.coach.toLowerCase().includes(search)) return false;
        if (campus !== "ALL" && item.teacher.campus !== campus) return false;
        if (level !== "ALL" && item.profLevel !== level) return false;
        if (obsStatus === "OBSERVED" && item.obsCount === 0) return false;
        if (obsStatus === "UNOBSERVED" && item.obsCount > 0) return false;
        return true;
      });

      enriched.sort((a, b) => {
        if (sortBy === "SCORE_DESC") return (b.latestScore ?? -1) - (a.latestScore ?? -1);
        if (sortBy === "GROWTH_DESC") return (b.growth ?? -99) - (a.growth ?? -99);
        if (sortBy === "CAMPUS_ASC") return a.teacher.campus.localeCompare(b.teacher.campus);
        return a.teacher.name.localeCompare(b.teacher.name);
      });

      document.getElementById("at-showing-label").textContent = `Showing ${enriched.length} of ${appState.teachers.length} teachers`;

      const tbody = document.getElementById("all-teachers-table-body");
      tbody.innerHTML = enriched.map(({ teacher: t, obsCount, baseScore, latestScore, growth, profLevel }) => {
        const growthHtml = growth === null
          ? `<span class="text-slate-400">—</span>`
          : `<span class="font-bold ${growth > 0 ? 'text-emerald-600' : growth < 0 ? 'text-rose-600' : 'text-slate-600'}">${growth > 0 ? '+' : ''}${growth.toFixed(2)} <span class="font-normal text-[10px]">(${growth > 0 ? '+' : ''}${scorePct(growth)} pts)</span></span>`;

        return `
          <tr class="hover:bg-slate-50 transition">
            <td class="py-3 px-4">
              <div class="font-bold text-slate-900">${t.name}</div>
              <div class="text-[11px] text-slate-500">Coach: ${t.coach}</div>
            </td>
            <td class="py-3 px-4 font-semibold text-slate-800">${t.campus}</td>
            <td class="py-3 px-4 text-slate-600">${t.subject} (${t.grade})</td>
            <td class="py-3 px-4 text-center font-bold">${obsCount}</td>
            <td class="py-3 px-4 text-center font-mono">${fmtScore(baseScore)}</td>
            <td class="py-3 px-4 text-center font-mono font-extrabold text-slate-900">${fmtScore(latestScore)}</td>
            <td class="py-3 px-4 text-center">${growthHtml}</td>
            <td class="py-3 px-4">
              <span class="inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getProficiencyBadgeClass(profLevel)}">${profLevel}</span>
            </td>
            <td class="py-3 px-4 text-right whitespace-nowrap space-x-1">
              <button onclick="navigateToSingleTeacher('${t.id}')" class="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold">Profile</button>
              <button onclick="navigateToObserveTeacher('${t.id}', true)" class="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold">+ Obs</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    // 14. VIEW 4: SINGLE TEACHER DASHBOARD
    // ===== Single-teacher full profile: details, training record, attendance record =====
    // Leave value in days. Short = 0.25 day, Half = 0.5 day, Short Half = 0.75 day (short + half). Present/Late are not leave.
    const LEAVE_DAYS = { "Casual": 1, "Casual Short": 0.25, "Casual Half": 0.5, "Casual Short Half": 0.75, "Sick": 1, "Sick Short": 0.25, "Sick Half": 0.5, "Sick Short Half": 0.75, "Paper Leave": 1, "Maternity Leave": 1, "Annual Leave": 1, "Uninformed Leave": 1 };
    const fmtDays = v => Number.isInteger(v) ? String(v) : String(+v.toFixed(2));
    // days attended credited for one marked status: Present/Late = 1; partial leave = the part of the day worked; full leave = 0
    const attendedCredit = st => LEAVE_DAYS[st] === undefined ? 1 : (LEAVE_DAYS[st] < 1 ? 1 - LEAVE_DAYS[st] : 0);
    let stAttMonth = "ALL";
    function stSetAttMonth(v) { stAttMonth = v; renderProfilePanel(); }
    function attBadgeClass(st) {
      if (st === "Present") return "bg-emerald-50 text-emerald-800 border-emerald-300";
      if (st === "Late") return "bg-amber-50 text-amber-800 border-amber-300";
      if (st.indexOf("Casual") === 0) return "bg-sky-50 text-sky-800 border-sky-300";
      if (st.indexOf("Sick") === 0) return "bg-violet-50 text-violet-800 border-violet-300";
      if (st === "Maternity Leave") return "bg-pink-50 text-pink-800 border-pink-300";
      if (st === "Annual Leave") return "bg-indigo-50 text-indigo-800 border-indigo-300";
      if (st === "Uninformed Leave") return "bg-red-50 text-red-800 border-red-300";
      return "bg-slate-100 text-slate-800 border-slate-300";
    }
    function renderProfilePanel() {
      const t = appState.teachers.find(x => x.id === appState.selectedTeacherId), el = document.getElementById("st-profile-panel");
      if (!t || !el) return;
      const E = escapeHtml, V = v => (v === undefined || v === null || v === "") ? "—" : E(String(v));
      const obs = t.observations || [], last = obs.length ? computeObservationMetrics(obs[obs.length - 1].ratings) : null;
      const facts = [["Teacher ID", t.id], ["Campus", t.campus], ["Staff type", t.staffType], ["Position", t.roleNote || "Teacher"], ["Subject", t.subject], ["Grade / Class", t.grade], ["Coach", t.coach], ["Joining date", t.joiningDate], ["Academic year", t.academicYear], ["Observations", obs.length], ["Latest overall score", fmtScore(last && last.overallAvg)], ["Coaching plans", (t.coachingPlans || []).length], ["HR / conduct entries", (t.hrNotes || []).length]];
      const trs = teacherTrainings(t);
      const recs = Object.keys(appState.attendance || {}).sort().reverse().map(d => ({ d, r: appState.attendance[d][t.id] })).filter(x => x.r && (x.r.status || x.r.note));
      const months = Array.from(new Set(recs.map(x => x.d.slice(0, 7))));
      if (stAttMonth !== "ALL" && months.indexOf(stAttMonth) < 0) stAttMonth = "ALL";
      const shown = recs.filter(x => stAttMonth === "ALL" || x.d.slice(0, 7) === stAttMonth);
      const grp = st => st.indexOf("Casual") === 0 ? "Casual" : st.indexOf("Sick") === 0 ? "Sick" : st;
      const tot = {}; let marked = 0, present = 0;
      shown.forEach(x => { if (x.r.status) { const g = grp(x.r.status), w = LEAVE_DAYS[x.r.status]; tot[g] = (tot[g] || 0) + (w === undefined ? 1 : w); present += attendedCredit(x.r.status); marked++; } });
      el.innerHTML = `
        <div class="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3"><div><h3 class="font-bold text-sm uppercase tracking-wider">Teacher Profile, Training &amp; Attendance</h3><p class="text-xs text-slate-300 mt-0.5">${E(t.name)} · ${E(t.campus)}</p></div><button type="button" onclick="downloadTeacherReport('${t.id}')" class="no-print px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-extrabold transition flex items-center gap-1.5"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>Download full report (PDF)</button></div>
        <div class="p-5 space-y-6">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3">${facts.map(f => `<div class="p-3 rounded-lg bg-slate-50 border border-slate-200"><div class="text-[10px] font-bold uppercase tracking-wider text-slate-500">${f[0]}</div><div class="text-sm font-semibold text-slate-900 mt-0.5 break-words">${f[0] === "Coach" ? coachSelectHtml(t) : f[0] === "Staff type" ? staffSelectHtml(t, "w-full px-2 py-1 rounded-lg border text-sm font-semibold " + staffTone(t)) : V(f[1])}</div></div>`).join("")}</div>
          ${bioSectionHtml(t)}
          <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div>
              <h4 class="font-bold text-slate-900 text-sm mb-2">Training record <span class="ml-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px]">${trs.length}</span></h4>
              <div class="overflow-x-auto rounded-lg border border-slate-200"><table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-500"><tr><th class="px-3 py-2">Training</th><th class="px-3 py-2">Dates</th><th class="px-3 py-2">Facilitator</th><th class="px-3 py-2">Status</th></tr></thead><tbody class="divide-y divide-slate-100">${trs.length ? trs.map(x => `<tr><td class="px-3 py-2 font-semibold text-slate-900">${E(x.w.title)}</td><td class="px-3 py-2">${E(x.w.dates)}</td><td class="px-3 py-2">${E(x.w.facilitator)}</td><td class="px-3 py-2"><span class="px-2 py-0.5 rounded-full border text-[11px] font-semibold ${getTrainingBadgeClass(x.status)}">${E(x.status)}</span></td></tr>`).join("") : '<tr><td colspan="4" class="px-3 py-5 text-center text-slate-400">Not enrolled in any training yet.</td></tr>'}</tbody></table></div>
            </div>
            <div>
              <div class="flex items-center justify-between gap-2 mb-2"><h4 class="font-bold text-slate-900 text-sm">Attendance record</h4>
                <select onchange="stSetAttMonth(this.value)" class="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white"><option value="ALL">All time</option>${months.map(m => `<option value="${m}" ${m === stAttMonth ? "selected" : ""}>${m}</option>`).join("")}</select></div>
              <div class="flex flex-wrap gap-1.5 mb-2 text-[11px] font-bold"><span class="px-2.5 py-1 rounded-full bg-slate-900 text-white">${marked} days marked</span>${marked ? `<span class="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800">${Math.round(present / marked * 100)}% attended</span>` : ""}${Object.keys(tot).map(k => `<span class="px-2.5 py-1 rounded-full border ${attBadgeClass(k)}">${E(k)} ${fmtDays(tot[k])}</span>`).join("")}</div>
              <div class="overflow-auto max-h-72 rounded-lg border border-slate-200"><table class="w-full text-left text-xs"><thead class="bg-slate-50 text-slate-500 sticky top-0"><tr><th class="px-3 py-2">Date</th><th class="px-3 py-2">Status</th><th class="px-3 py-2">Note</th></tr></thead><tbody class="divide-y divide-slate-100">${shown.length ? shown.map(x => `<tr><td class="px-3 py-2 font-mono">${E(x.d)}</td><td class="px-3 py-2">${x.r.status ? `<span class="px-2 py-0.5 rounded-full border text-[11px] font-semibold ${attBadgeClass(x.r.status)}">${E(x.r.status)}</span>` : "—"}</td><td class="px-3 py-2 text-slate-600">${V(x.r.note)}</td></tr>`).join("") : '<tr><td colspan="3" class="px-3 py-5 text-center text-slate-400">No attendance marked yet.</td></tr>'}</tbody></table></div>
            </div>
          </div>
        </div>`;
    }
    function renderSingleTeacherDashboard() {
      renderSingleTeacherDashboardCore();
      renderProfilePanel();
      renderCoordPanel();
    }

    function renderSingleTeacherDashboardCore() {
      const sel = document.getElementById("st-teacher-select");
      populateTeacherDropdownGrouped(sel, appState.selectedTeacherId);

      sel.onchange = () => {
        appState.selectedTeacherId = sel.value;
        renderSingleTeacherDashboard();
      };

      const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId) || appState.teachers[0];
      appState.selectedTeacherId = teacher.id;

      document.getElementById("st-name").textContent = teacher.name;
      document.getElementById("st-id").textContent = teacher.id;
      document.getElementById("st-campus").textContent = `Campus: ${teacher.campus}`;
      const trBadge = document.getElementById("st-training-badge");
      trBadge.textContent = `Training: ${teacher.trainingStatus}`;
      trBadge.className = `px-2.5 py-0.5 rounded-full border text-xs font-semibold ${getTrainingBadgeClass(teacher.trainingStatus)}`;
      document.getElementById("st-details").textContent = `${teacher.roleNote} · Subject: ${teacher.subject} · Grade: ${teacher.grade} · Coach: ${teacher.coach}`;
      document.getElementById("st-btn-new-obs").onclick = () => navigateToObserveTeacher(teacher.id, true);

      const obsList = teacher.observations;
      const obsCount = obsList.length;
      document.getElementById("st-kpi-obs").textContent = obsCount;
      document.getElementById("st-kpi-dates").textContent = obsCount > 0
        ? `1st: ${obsList[0].date} · Last: ${obsList[obsCount - 1].date}`
        : "No observations yet";

      const baseM = obsCount > 0 ? computeObservationMetrics(obsList[0].ratings) : null;
      const latestM = obsCount > 0 ? computeObservationMetrics(obsList[obsCount - 1].ratings) : null;

      document.getElementById("st-kpi-base").textContent = fmtScore(baseM && baseM.overallAvg);
      document.getElementById("st-kpi-latest").textContent = fmtScore(latestM && latestM.overallAvg);
      document.getElementById("st-kpi-level").textContent = latestM ? latestM.proficiencyLevel : "Unobserved";

      if (baseM && latestM && baseM.overallAvg !== null && latestM.overallAvg !== null && obsCount > 1) {
        const diff = latestM.overallAvg - baseM.overallAvg;
        document.getElementById("st-kpi-growth").textContent = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)} (${diff >= 0 ? '+' : ''}${scorePct(diff)} pts)`;
      } else {
        document.getElementById("st-kpi-growth").textContent = "—";
      }

      const todayStr = new Date().toISOString().slice(0, 10);
      const plans = teacher.coachingPlans || [];
      const openPlans = plans.filter(p => p.status !== "Completed");
      const overduePlans = openPlans.filter(p => p.dueDate && p.dueDate < todayStr);
      document.getElementById("st-kpi-open-cp").textContent = openPlans.length;
      document.getElementById("st-kpi-overdue-cp").textContent = overduePlans.length;

      // Strongest & Priority Areas
      const strongEl = document.getElementById("st-strongest-list");
      const weakEl = document.getElementById("st-weakest-list");
      if (latestM && latestM.ratedItems.length > 0) {
        const top4 = [...latestM.ratedItems].sort((a, b) => b.score - a.score).slice(0, 4);
        strongEl.innerHTML = top4.map(i => `
          <li class="flex items-center justify-between p-2 rounded-lg bg-emerald-50/70 border border-emerald-200/60">
            <span><strong>#${i.num}</strong> ${i.title}</span>
            <span class="font-bold text-emerald-700">${i.score} / 3</span>
          </li>
        `).join("");

        const weak = latestM.ratedItems.filter(i => i.score <= 1).slice(0, 5);
        weakEl.innerHTML = weak.length > 0
          ? weak.map(i => `
              <li class="flex items-center justify-between p-2 rounded-lg bg-rose-50/70 border border-rose-200/60">
                <span><strong>#${i.num}</strong> ${i.title}</span>
                <span class="font-bold text-rose-700">${i.score} / 3</span>
              </li>
            `).join("")
          : `<li class="text-slate-500 italic">No actions scored ≤ 1 in the latest observation.</li>`;
      } else {
        strongEl.innerHTML = `<li class="text-slate-400">Log OBS-01 to view strongest actions.</li>`;
        weakEl.innerHTML = `<li class="text-slate-400">Log OBS-01 to view priority growth areas.</li>`;
      }

      // Trajectory Chart
      if (typeof Chart !== "undefined") {
        if (charts.stTraj) charts.stTraj.destroy();
        charts.stTraj = new Chart(document.getElementById("chart-st-trajectory"), {
          type: "line",
          data: {
            labels: obsList.map(o => `${o.obsId} (${o.date})`),
            datasets: [{
              label: "Overall Rubric Score",
              data: obsList.map(o => {
                const m = computeObservationMetrics(o.ratings);
                return m.overallAvg !== null ? Number(m.overallAvg.toFixed(2)) : null;
              }),
              borderColor: "#4F46E5",
              backgroundColor: "rgba(79, 70, 229, 0.12)",
              fill: true,
              borderWidth: 3,
              tension: 0.25,
              pointRadius: 5
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 3 } },
            plugins: { legend: { display: false } }
          }
        });
      }

      // Coaching Plan Form & Table
      const cpSel = document.getElementById("cp-action-num");
      cpSel.innerHTML = TEACHER_ACTIONS.map(a => `<option value="${a.num}">#${a.num} · ${a.title} (${a.domainCode})</option>`).join("");

      const cpBody = document.getElementById("st-coaching-table-body");
      cpBody.innerHTML = plans.length > 0
        ? plans.map((cp, idx) => {
            const act = TEACHER_ACTIONS.find(a => a.num === Number(cp.actionNum));
            const isOverdue = cp.status !== "Completed" && cp.dueDate && cp.dueDate < todayStr;
            return `
              <tr class="hover:bg-slate-50">
                <td class="py-2.5 px-4">
                  <div class="font-bold text-slate-900">#${cp.actionNum} ${act ? act.title : ""}</div>
                  <div class="text-[11px] text-slate-500">${act ? act.domainName : ""}</div>
                </td>
                <td class="py-2.5 px-4 text-slate-700">${cp.steps}</td>
                <td class="py-2.5 px-4 whitespace-nowrap">
                  <span class="font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}">${cp.dueDate}</span>
                  ${isOverdue ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">OVERDUE</span>' : ''}
                </td>
                <td class="py-2.5 px-4">
                  <select onchange="updateCoachingStatus('${teacher.id}', ${idx}, this.value)" class="px-2 py-1 rounded border text-xs font-semibold ${cp.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}">
                    <option value="Not Started" ${cp.status === "Not Started" ? "selected" : ""}>Not Started</option>
                    <option value="In Progress" ${cp.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Completed" ${cp.status === "Completed" ? "selected" : ""}>Completed</option>
                    <option value="On Hold" ${cp.status === "On Hold" ? "selected" : ""}>On Hold</option>
                  </select>
                </td>
              </tr>
            `;
          }).join("")
        : `<tr><td colspan="4" class="py-6 text-center text-slate-400">No coaching targets added yet.</td></tr>`;

      // Complete 37-Action Longitudinal Table
      render37ActionsLongitudinalTable(obsList);
    }

    function render37ActionsLongitudinalTable(obsList) {
      const table = document.getElementById("st-37-actions-table");
      const obsHeaders = obsList.map(o => `<th class="py-3 px-2.5 text-center">${o.obsId}</th>`).join("");

      const thead = `
        <thead>
          <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <th class="py-3 px-3 text-center">#</th>
            <th class="py-3 px-3">Domain</th>
            <th class="py-3 px-4">Teacher Action</th>
            <th class="py-3 px-3 text-center">Baseline</th>
            <th class="py-3 px-3 text-center">Latest</th>
            <th class="py-3 px-3 text-center">Growth</th>
            <th class="py-3 px-3">Latest Status</th>
            ${obsHeaders}
          </tr>
        </thead>
      `;

      const tbody = TEACHER_ACTIONS.map(act => {
        const scores = obsList.map(o => {
          const entry = o.ratings ? o.ratings[act.num] : null;
          const opt = entry ? RATING_OPTIONS.find(x => x.label === entry.rating) : null;
          return opt ? opt.score : null;
        });

        const valid = scores.filter(s => s !== null);
        const base = valid.length > 0 ? valid[0] : null;
        const latest = valid.length > 0 ? valid[valid.length - 1] : null;
        const growth = (base !== null && latest !== null && valid.length > 1) ? (latest - base) : null;
        const latestEntry = obsList.length > 0 && obsList[obsList.length - 1].ratings ? obsList[obsList.length - 1].ratings[act.num] : null;
        const latestLabel = latestEntry ? latestEntry.rating : "Not Observed";

        const obsCells = scores.map(s => {
          if (s === null) return `<td class="py-2 px-2.5 text-center text-slate-400">N/O</td>`;
          const cls = s === 3 ? "bg-indigo-600 text-white" : s === 2 ? "bg-emerald-100 text-emerald-800" : s === 1 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800";
          return `<td class="py-2 px-2.5 text-center"><span class="inline-block w-6 h-6 leading-6 rounded font-bold text-xs ${cls}">${s}</span></td>`;
        }).join("");

        return `
          <tr class="border-b border-slate-100 hover:bg-slate-50/80 text-xs">
            <td class="py-2 px-3 text-center font-mono font-bold text-slate-600">${act.num}</td>
            <td class="py-2 px-3 text-slate-500 whitespace-nowrap">${act.domainCode}</td>
            <td class="py-2 px-4 font-semibold text-slate-900">${act.title}</td>
            <td class="py-2 px-3 text-center font-mono">${base !== null ? base : "—"}</td>
            <td class="py-2 px-3 text-center font-mono font-bold text-slate-900">${latest !== null ? latest : "—"}</td>
            <td class="py-2 px-3 text-center font-bold ${growth > 0 ? 'text-emerald-600' : growth < 0 ? 'text-rose-600' : 'text-slate-400'}">
              ${growth !== null ? (growth > 0 ? '+' + growth : growth) : "—"}
            </td>
            <td class="py-2 px-3">
              <span class="inline-block px-2 py-0.5 rounded border text-[10px] font-semibold ${getProficiencyBadgeClass(latestLabel)}">${latestLabel}</span>
            </td>
            ${obsCells}
          </tr>
        `;
      }).join("");

      table.innerHTML = thead + `<tbody>${tbody}</tbody>`;
    }

    function initCoachingPlanForm() {
      document.getElementById("coaching-plan-form").addEventListener("submit", e => {
        e.preventDefault();
        const teacher = appState.teachers.find(t => t.id === appState.selectedTeacherId);
        if (!teacher) return;

        const actionNum = parseInt(document.getElementById("cp-action-num").value, 10);
        const steps = document.getElementById("cp-steps").value.trim();
        const dueDate = document.getElementById("cp-due-date").value;
        if (!steps || !dueDate) return;

        if (!teacher.coachingPlans) teacher.coachingPlans = [];
        teacher.coachingPlans.unshift({
          id: "CP-" + Date.now(),
          actionNum,
          steps,
          dueDate,
          status: "In Progress"
        });

        saveState();
        document.getElementById("cp-steps").value = "";
        renderSingleTeacherDashboard();
        showToast("Coaching target added.");
      });
    }

    function updateCoachingStatus(teacherId, idx, newStatus) {
      const teacher = appState.teachers.find(t => t.id === teacherId);
      if (teacher && teacher.coachingPlans[idx]) {
        teacher.coachingPlans[idx].status = newStatus;
        saveState();
        renderSingleTeacherDashboard();
        showToast(`Status updated to ${newStatus}.`);
      }
    }

    // 15. VIEW 5: SCHOOL (CAMPUS) DASHBOARD
    function renderSchoolDashboard() {
      const campusStats = IFEEL_CAMPUSES.map(campus => {
        const roster = appState.teachers.filter(t => t.campus === campus);
        const observed = roster.filter(t => t.observations.length > 0);
        const totalObs = roster.reduce((s, t) => s + t.observations.length, 0);

        let overallArr = [];
        const domSums = {};
        const domCounts = {};
        DOMAINS.forEach(d => { domSums[d.code] = 0; domCounts[d.code] = 0; });

        observed.forEach(t => {
          const latest = t.observations[t.observations.length - 1];
          const m = computeObservationMetrics(latest.ratings);
          if (m.overallAvg !== null) overallArr.push(m.overallAvg);
          DOMAINS.forEach(d => {
            const v = m.domainAverages[d.code];
            if (v !== null) {
              domSums[d.code] += v;
              domCounts[d.code]++;
            }
          });
        });

        const avgScore = overallArr.length ? (overallArr.reduce((a, b) => a + b, 0) / overallArr.length) : null;
        const domainMeans = DOMAINS.map(d => ({
          code: d.code,
          short: d.short,
          avg: domCounts[d.code] > 0 ? (domSums[d.code] / domCounts[d.code]) : null
        })).filter(x => x.avg !== null);

        const strongest = domainMeans.length ? [...domainMeans].sort((a, b) => b.avg - a.avg)[0] : null;
        const weakest = domainMeans.length ? [...domainMeans].sort((a, b) => a.avg - b.avg)[0] : null;

        return {
          campus,
          rosterSize: roster.length,
          observedCount: observed.length,
          totalObs,
          avgScore,
          strongest: strongest ? `${strongest.short} (${fmtScore(strongest.avg)})` : "—",
          weakest: weakest ? `${weakest.short} (${fmtScore(weakest.avg)})` : "—"
        };
      });

      if (typeof Chart !== "undefined") {
        if (charts.campusBars) charts.campusBars.destroy();
        charts.campusBars = new Chart(document.getElementById("chart-campus-bars"), {
          type: "bar",
          data: {
            labels: campusStats.map(c => c.campus),
            datasets: [{
              label: "Campus Mean Score (0–3)",
              data: campusStats.map(c => c.avgScore !== null ? Number(c.avgScore.toFixed(2)) : 0),
              backgroundColor: campusStats.map(c => c.avgScore !== null ? "#059669" : "#CBD5E1"),
              borderRadius: 5
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true, max: 3 } },
            plugins: { legend: { display: false } }
          }
        });
      }

      const tbody = document.getElementById("campus-ledger-body");
      tbody.innerHTML = campusStats.map(c => `
        <tr onclick="selectDrilldownCampus('${c.campus}')" class="cursor-pointer hover:bg-indigo-50/50 transition ${c.campus === appState.selectedDrilldownCampus ? 'bg-indigo-50/70' : ''}">
          <td class="py-3 px-4 font-bold text-slate-900">${c.campus}</td>
          <td class="py-3 px-4 text-center font-semibold">${c.rosterSize}</td>
          <td class="py-3 px-4 text-center">${c.observedCount}</td>
          <td class="py-3 px-4 text-center font-semibold">${c.totalObs}</td>
          <td class="py-3 px-4 text-center font-mono font-extrabold text-slate-900">${fmtScore(c.avgScore)}</td>
          <td class="py-3 px-4 text-emerald-700 font-medium">${c.strongest}</td>
          <td class="py-3 px-4 text-amber-700 font-medium">${c.weakest}</td>
        </tr>
      `).join("");

      renderCampusDrilldown();
    }

    function selectDrilldownCampus(campus) {
      appState.selectedDrilldownCampus = campus;
      document.getElementById("campus-drilldown-select").value = campus;
      renderSchoolDashboard();
    }

    function renderCampusDrilldown() {
      const campus = document.getElementById("campus-drilldown-select").value || appState.selectedDrilldownCampus;
      appState.selectedDrilldownCampus = campus;
      document.getElementById("drilldown-campus-heading").textContent = `Campus: ${campus}`;

      const roster = appState.teachers.filter(t => t.campus === campus);
      const tbody = document.getElementById("drilldown-teachers-body");
      tbody.innerHTML = roster.map(t => {
        const obsCount = t.observations.length;
        const latestM = obsCount > 0 ? computeObservationMetrics(t.observations[obsCount - 1].ratings) : null;
        const level = latestM ? latestM.proficiencyLevel : "Unobserved";
        return `
          <tr class="hover:bg-slate-50">
            <td class="py-2.5 px-4 font-bold text-slate-900">${t.name}</td>
            <td class="py-2.5 px-4 text-slate-600">${t.roleNote} · ${t.subject} (${t.grade})</td>
            <td class="py-2.5 px-4 text-center font-bold">${obsCount}</td>
            <td class="py-2.5 px-4 text-center font-mono font-bold">${fmtScore(latestM && latestM.overallAvg)}</td>
            <td class="py-2.5 px-4"><span class="px-2 py-0.5 rounded border text-[10px] font-semibold ${getProficiencyBadgeClass(level)}">${level}</span></td>
            <td class="py-2.5 px-4"><span class="px-2 py-0.5 rounded-full border text-[10px] font-semibold ${getTrainingBadgeClass(t.trainingStatus)}">${t.trainingStatus}</span></td>
            <td class="py-2.5 px-4 text-right space-x-1">
              <button onclick="navigateToSingleTeacher('${t.id}')" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold">Profile</button>
              <button onclick="navigateToObserveTeacher('${t.id}', true)" class="px-2 py-1 rounded bg-slate-900 text-white font-semibold">+ Obs</button>
            </td>
          </tr>
        `;
      }).join("");
    }

    // 16. VIEW 6: TRAINING ATTENDANCE TRACKER
    // ===== Training records: one workshop -> many enrolled teachers; one teacher -> many workshops =====
    const trUI = { selected: new Set(), editingId: null };
    function wsEnr(w) { return w.enrollments || (w.enrollments = {}); }
    function teacherTrainings(t) {
      return appState.workshops.filter(w => wsEnr(w)[t.id]).map(w => ({ w: w, status: w.enrollments[t.id] }));
    }
    function syncTrainingFields() {
      appState.teachers.forEach(t => {
        if (t.workshopId && t.trainingStatus && t.trainingStatus !== "Not Enrolled" && !appState.workshops.some(x => wsEnr(x)[t.id])) {
          const w = appState.workshops.find(x => x.id === t.workshopId);
          if (w) wsEnr(w)[t.id] = t.trainingStatus;
        }
      });
      appState.teachers.forEach(t => {
        const tr = teacherTrainings(t), last = tr[tr.length - 1];
        t.workshopId = last ? last.w.id : "";
        t.trainingStatus = last ? last.status : "Not Enrolled";
      });
    }
    function trTeacher(id) { return appState.teachers.find(t => t.id === id); }

    function renderTrPicker() {
      const box = document.getElementById("tr-picker"); if (!box) return;
      const q = (document.getElementById("tr-pick-search").value || "").trim().toLowerCase();
      const cf = document.getElementById("tr-pick-campus").value || "ALL";
      const keep = box.scrollTop;
      box.innerHTML = IFEEL_CAMPUSES.filter(c => cf === "ALL" || c === cf).map(c => {
        const all = appState.teachers.filter(t => t.campus === c);
        const list = all.filter(t => t.name.toLowerCase().includes(q)).sort((x, y) => x.name.localeCompare(y.name));
        if (!list.length) return "";
        const sel = all.filter(t => trUI.selected.has(t.id)).length;
        return `<div class="sticky top-0 bg-slate-100 px-3 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-700"><span>${escapeHtml(c)} · ${sel}/${all.length}</span><span class="flex gap-1"><button type="button" onclick="trPickCampus('${c}', true)" class="px-2 py-0.5 rounded border border-slate-300 bg-white hover:bg-slate-50">Select all</button><button type="button" onclick="trPickCampus('${c}', false)" class="px-2 py-0.5 rounded border border-slate-300 bg-white hover:bg-slate-50">None</button></span></div>` +
          list.map(t => `<label class="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 cursor-pointer"><input type="checkbox" ${trUI.selected.has(t.id) ? "checked" : ""} onchange="trPick('${t.id}', this.checked)" class="accent-teal-700" /><span class="text-slate-800">${escapeHtml(t.name)}</span></label>`).join("");
      }).join("") || '<div class="p-4 text-center text-slate-400">No teachers match.</div>';
      box.scrollTop = keep;
      document.getElementById("tr-picked-count").textContent = trUI.selected.size + " selected";
    }
    function trPick(id, on) { if (on) trUI.selected.add(id); else trUI.selected.delete(id); renderTrPicker(); }
    function trPickCampus(c, on) {
      const q = (document.getElementById("tr-pick-search").value || "").trim().toLowerCase();
      appState.teachers.filter(t => t.campus === c && t.name.toLowerCase().includes(q)).forEach(t => { if (on) trUI.selected.add(t.id); else trUI.selected.delete(t.id); });
      renderTrPicker();
    }
    function trReset() {
      trUI.selected = new Set(); trUI.editingId = null;
      ["ws-new-title", "ws-new-dates", "ws-new-lead", "tr-pick-search"].forEach(id => { document.getElementById(id).value = ""; });
      document.getElementById("ws-form-title").textContent = "Create Training Record";
      document.getElementById("ws-submit-btn").textContent = "Save Training Record";
      document.getElementById("ws-cancel-edit").classList.add("hidden");
      renderTrPicker();
    }
    function trEdit(wid) {
      const w = appState.workshops.find(x => x.id === wid); if (!w) return;
      trUI.editingId = wid; trUI.selected = new Set(Object.keys(wsEnr(w)));
      document.getElementById("ws-new-title").value = w.title; document.getElementById("ws-new-dates").value = w.dates; document.getElementById("ws-new-lead").value = w.facilitator;
      document.getElementById("ws-form-title").textContent = "Edit Training Record · " + w.id;
      document.getElementById("ws-submit-btn").textContent = "Update Training Record";
      document.getElementById("ws-cancel-edit").classList.remove("hidden");
      renderTrPicker();
      document.getElementById("ws-form-card").scrollIntoView({ behavior: "smooth", block: "start" });
    }
    function trDelete(wid) {
      const w = appState.workshops.find(x => x.id === wid); if (!w) return;
      const n = Object.keys(wsEnr(w)).length;
      showConfirmModal("Delete training record?", `"${w.title}" and its ${n} enrollment(s) will be removed from every teacher's record. This cannot be undone.`, () => {
        appState.workshops = appState.workshops.filter(x => x.id !== wid);
        if (trUI.editingId === wid) trReset();
        syncTrainingFields(); saveState(); renderTrainingTracker(); showToast(`Training record "${w.title}" deleted.`);
      });
    }
    function trSetStatus(wid, tid, status) {
      const w = appState.workshops.find(x => x.id === wid); if (!w || !wsEnr(w)[tid]) return;
      w.enrollments[tid] = status; syncTrainingFields(); saveState(); renderTrainingTracker();
      const t = trTeacher(tid); showToast(`${t ? t.name : "Teacher"}: ${status}.`);
    }
    function trRemove(wid, tid) {
      const w = appState.workshops.find(x => x.id === wid); if (!w) return;
      delete wsEnr(w)[tid]; if (trUI.editingId === wid) trUI.selected.delete(tid);
      syncTrainingFields(); saveState(); renderTrainingTracker(); if (trUI.editingId) renderTrPicker();
      const t = trTeacher(tid); showToast(`${t ? t.name : "Teacher"} removed from "${w.title}".`);
    }

    function renderTrainingTracker() {
      let att = 0, reg = 0, comp = 0;
      appState.workshops.forEach(w => Object.values(wsEnr(w)).forEach(st => { if (st === "Attending") att++; else if (st === "Registered") reg++; else if (st === "Completed") comp++; }));
      document.getElementById("tr-kpi-workshops").textContent = appState.workshops.length;
      document.getElementById("tr-kpi-attending").textContent = att;
      document.getElementById("tr-kpi-registered").textContent = reg;
      document.getElementById("tr-kpi-completed").textContent = comp;

      const filterWs = document.getElementById("tr-filter-workshop");
      const prevFilterWs = filterWs.value;
      filterWs.innerHTML = `<option value="ALL">All Workshops</option>` + appState.workshops.map(w => `<option value="${w.id}">${escapeHtml(w.title)}</option>`).join("");
      if ([...filterWs.options].some(o => o.value === prevFilterWs)) filterWs.value = prevFilterWs;

      document.getElementById("workshops-list-cards").innerHTML = appState.workshops.length ? appState.workshops.map(w => {
        const en = Object.entries(wsEnr(w));
        const cnt = st => en.filter(e => e[1] === st).length;
        const names = en.map(e => trTeacher(e[0])).filter(Boolean).map(t => t.name);
        return `
          <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div class="text-[11px] font-bold uppercase tracking-wider text-indigo-600">${escapeHtml(w.domainFocus || "")} · ${w.id}</div>
                <h4 class="font-bold text-slate-900 text-sm mt-0.5">${escapeHtml(w.title)}</h4>
                <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(w.dates)} · Facilitator: ${escapeHtml(w.facilitator)}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0 text-xs">
                <button type="button" onclick="trEdit('${w.id}')" class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 hover:bg-slate-50">Edit</button>
                <button type="button" onclick="trDelete('${w.id}')" class="px-3 py-1.5 rounded-lg border border-rose-300 bg-white font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span class="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">Enrolled ${en.length}</span>
              <span class="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">${cnt("Attending")} Attending</span>
              <span class="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700">${cnt("Registered")} Registered</span>
              <span class="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700">${cnt("Completed")} Completed</span>
            </div>
            ${names.length ? `<p class="text-[11px] text-slate-600 leading-relaxed">${names.slice(0, 12).map(escapeHtml).join(", ")}${names.length > 12 ? ` <strong>+${names.length - 12} more</strong>` : ""}</p>` : `<p class="text-[11px] text-slate-400">No teachers enrolled yet. Use Edit to add teachers.</p>`}
          </div>`;
      }).join("") : '<p class="text-xs text-slate-400 p-4 border border-dashed border-slate-300 rounded-lg">No training records yet. Create one on the left.</p>';

      const wsF = document.getElementById("tr-filter-workshop").value;
      const campF = document.getElementById("tr-filter-campus").value;
      const statF = document.getElementById("tr-filter-status").value;
      const rows = [];
      appState.workshops.forEach(w => {
        if (wsF !== "ALL" && w.id !== wsF) return;
        Object.entries(wsEnr(w)).forEach(([tid, st]) => {
          const t = trTeacher(tid); if (!t) return;
          if (campF !== "ALL" && t.campus !== campF) return;
          if (statF !== "ALL" && st !== statF) return;
          rows.push({ w, t, st });
        });
      });
      rows.sort((x, y) => x.t.campus.localeCompare(y.t.campus) || x.t.name.localeCompare(y.t.name));
      const tbody = document.getElementById("training-roster-body");
      if (!rows.length) { tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400">No enrolled teachers match. Create a training record and tick the teachers.</td></tr>`; return; }
      tbody.innerHTML = rows.map(({ w, t, st }) => {
        const obsCount = t.observations.length;
        const baseM = obsCount > 0 ? computeObservationMetrics(t.observations[0].ratings) : null;
        const latestM = obsCount > 0 ? computeObservationMetrics(t.observations[obsCount - 1].ratings) : null;
        const baseSc = baseM && baseM.overallAvg !== null ? baseM.overallAvg : null;
        const latSc = latestM && latestM.overallAvg !== null ? latestM.overallAvg : null;
        const diff = (baseSc !== null && latSc !== null && obsCount > 1) ? (latSc - baseSc) : null;
        return `
          <tr class="hover:bg-slate-50">
            <td class="py-3 px-4 font-bold text-slate-900">${escapeHtml(t.name)}</td>
            <td class="py-3 px-4 font-semibold text-slate-700">${escapeHtml(t.campus)}</td>
            <td class="py-3 px-4 text-slate-700">${escapeHtml(w.title)}</td>
            <td class="py-3 px-4">
              <select onchange="trSetStatus('${w.id}', '${t.id}', this.value)" class="px-2.5 py-1 rounded-lg border text-xs font-semibold ${getTrainingBadgeClass(st)}">
                ${["Attending", "Registered", "Completed", "Absent"].map(o => `<option value="${o}" ${st === o ? "selected" : ""}>${o}</option>`).join("")}
              </select>
            </td>
            <td class="py-3 px-4 text-center font-mono">${fmtScore(baseSc)}</td>
            <td class="py-3 px-4 text-center font-mono font-bold">${fmtScore(latSc)}</td>
            <td class="py-3 px-4 text-center font-bold ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-rose-600' : 'text-slate-400'}">${diff !== null ? (diff > 0 ? '+' + diff.toFixed(2) : diff.toFixed(2)) : "—"}</td>
            <td class="py-3 px-4 text-center"><button type="button" onclick="trRemove('${w.id}', '${t.id}')" class="px-2 py-1 rounded border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50" title="Remove from this training">✕</button></td>
          </tr>`;
      }).join("");
    }

    function initTrainingForms() {
      document.getElementById("tr-pick-campus").innerHTML = `<option value="ALL">All campuses</option>` + IFEEL_CAMPUSES.map(c => `<option value="${c}">${c}</option>`).join("");
      document.getElementById("tr-pick-campus").addEventListener("change", renderTrPicker);
      document.getElementById("tr-pick-search").addEventListener("input", renderTrPicker);
      document.getElementById("new-workshop-form").addEventListener("submit", e => {
        e.preventDefault();
        const title = document.getElementById("ws-new-title").value.trim();
        const dates = document.getElementById("ws-new-dates").value.trim();
        const facilitator = document.getElementById("ws-new-lead").value.trim();
        const status = document.getElementById("ws-new-status").value;
        if (!title || !dates || !facilitator) return;
        let w = trUI.editingId ? appState.workshops.find(x => x.id === trUI.editingId) : null;
        const editing = !!w;
        if (w) { w.title = title; w.dates = dates; w.facilitator = facilitator; }
        else {
          const nextNum = appState.workshops.reduce((m, x) => Math.max(m, parseInt(String(x.id).replace(/\D/g, ""), 10) || 0), 0) + 1;
          w = { id: "WS-" + String(nextNum).padStart(2, "0"), title, dates, facilitator, domainFocus: "All Domains (A–H)", enrollments: {} };
          appState.workshops.push(w);
        }
        const cur = wsEnr(w), next = {};
        trUI.selected.forEach(id => { next[id] = cur[id] || status; });
        w.enrollments = next;
        syncTrainingFields(); saveState(); trReset(); renderTrainingTracker();
        showToast(`Training "${title}" ${editing ? "updated" : "saved"} with ${Object.keys(next).length} teacher(s).`);
      });
      document.getElementById("tr-filter-workshop").addEventListener("change", renderTrainingTracker);
      document.getElementById("tr-filter-campus").addEventListener("change", renderTrainingTracker);
      document.getElementById("tr-filter-status").addEventListener("change", renderTrainingTracker);
      renderTrPicker();
    }

    // 17. VIEW 7: APPROVED 37-ACTION RUBRIC REFERENCE MATRIX
    function renderRubricReference() {
      const search = (document.getElementById("rubric-ref-search").value || "").toLowerCase();
      const domFilter = document.getElementById("rubric-ref-domain").value;

      const filteredDomains = DOMAINS.filter(d => domFilter === "ALL" || d.code === domFilter);
      const container = document.getElementById("rubric-reference-container");

      container.innerHTML = filteredDomains.map(dom => {
        const actions = TEACHER_ACTIONS.filter(a => {
          if (a.domainCode !== dom.code) return false;
          if (!search) return true;
          const allText = [a.title, ...Object.values(a.descriptors)].join(" ").toLowerCase();
          return allText.includes(search) || String(a.num) === search;
        });

        if (actions.length === 0) return "";

        return `
          <div class="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <h3 class="font-bold text-sm tracking-wide">${dom.name}</h3>
              <span class="text-xs text-slate-300">${actions.length} Action(s)</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th class="py-3 px-3 w-12 text-center">#</th>
                    <th class="py-3 px-4 w-48">Teacher Action</th>
                    <th class="py-3 px-3 bg-rose-50/60 text-rose-900">Novice (0)</th>
                    <th class="py-3 px-3 bg-orange-50/60 text-orange-900">Inadequate (0)</th>
                    <th class="py-3 px-3 bg-amber-50/60 text-amber-900">Average · Beginner (1)</th>
                    <th class="py-3 px-3 bg-emerald-50/60 text-emerald-900">Good · Advanced (2)</th>
                    <th class="py-3 px-3 bg-indigo-50/60 text-indigo-900">Excellent · Exemplary (3)</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200 align-top">
                  ${actions.map(act => `
                    <tr class="hover:bg-slate-50/50">
                      <td class="py-3 px-3 text-center font-mono font-bold text-slate-900">${act.num}</td>
                      <td class="py-3 px-4 font-bold text-slate-900">${act.title}</td>
                      <td class="py-3 px-3 text-slate-700 leading-relaxed">${act.descriptors["Novice"]}</td>
                      <td class="py-3 px-3 text-slate-700 leading-relaxed">${act.descriptors["Inadequate"]}</td>
                      <td class="py-3 px-3 text-slate-700 leading-relaxed">${act.descriptors["Average (Beginner Proficiency)"]}</td>
                      <td class="py-3 px-3 text-slate-700 leading-relaxed">${act.descriptors["Good (Advanced Proficiency)"]}</td>
                      <td class="py-3 px-3 text-slate-700 leading-relaxed">${act.descriptors["Excellent (Exemplary)"]}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }).join("");
    }

    // 18. INITIALIZATION ON DOMCONTENTLOADED
    window.addEventListener("DOMContentLoaded", () => {
      const step = (name, fn) => { try { fn(); } catch (err) { console.warn("iFeel init step skipped (" + name + "):", err); } };
      step("state", loadState);
      step("dropdowns", populateAllDropdowns);
      step("navigation", () => document.querySelectorAll(".nav-btn").forEach(btn => btn.addEventListener("click", () => switchTab(btn.dataset.tab))));
      step("all-teachers filters", () => ["filter-at-search", "filter-at-campus", "filter-at-level", "filter-at-obs-status", "filter-at-sort"].forEach(id => document.getElementById(id).addEventListener(id === "filter-at-search" ? "input" : "change", renderAllTeachersTable)));
      step("campus drill-down", () => document.getElementById("campus-drilldown-select").addEventListener("change", renderCampusDrilldown));
      step("rubric reference", () => { document.getElementById("rubric-ref-search").addEventListener("input", renderRubricReference); document.getElementById("rubric-ref-domain").addEventListener("change", renderRubricReference); });
      step("directory", initOnboardingView);
      step("coaching plans", initCoachingPlanForm);
      step("training", initTrainingForms);
      step("coaches", renderCoachPanel);
      step("observation", startNewObservationForSelectedTeacher);
      step("first screen", () => switchTab((window.PORTAL && window.PORTAL.firstTab) || "onboarding"));
    });
  