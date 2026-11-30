(() => {
  const aliases = {
    'ml-crop': ['agriculture', 'crop', 'cereal', 'yield', 'harvest'],
    'ml-energy': ['energy', 'electricity', 'appliance', 'power consumption', 'forecast versus actual'],
    'ml-traffic': ['traffic', 'traffic sign', 'road sign', 'object detection'],
    'ml-face': ['facial recognition', 'face recognition', 'face matching', 'biometrics'],
    'ml-fashion': ['fashion', 'h m', 'recommendation', 'recommender', 'retail ranking'],
    'sukuk-capital': ['sukuk', 'fintech', 'banking', 'investment', 'payfort', 'wallet'],
    entertainment: ['entertainment', 'discover more', 'coupon', 'membership'],
    'quit-must': ['quit must', 'on device', 'content filtering'],
    bespokely: ['bespokely', 'hospitality', 'art hotel'],
    letterbird: ['letterbird', 'pen pal', 'postcard'],
    kynami: ['kynami', 'donation', 'recurring donation', 'giving ops'],
    'devex-delivery': ['devex', 'dispatch', 'delivery', 'courier', 'driver'],
    'flutter-product-assessment': ['flutter assessment', 'product management', 'riverpod', 'dio'],
  };

  const topics = [
    {
      terms: /\b(hire|contact|email|work together|work with you|collaborat\w*|availability|available|freelance\w*|rate|budget|pricing|cost)\b/,
      title: 'Working together',
      body: 'I work with founders and engineering teams on MVPs, individual features, and existing codebases. Share what you’re building and where you could use a hand.',
      links: [['Services', '#services'], ['Contact Farhan', '#contact']],
    },
    {
      terms: /\b(forecast\w*|time series|predictive modeling)\b/,
      title: 'Forecasting projects',
      body: 'The agriculture project estimates next year’s cereal yield. The energy project predicts the next hour of appliance demand and compares it with recorded usage.',
      projects: ['ml-crop', 'ml-energy'],
    },
    {
      terms: /\b(computer vision|image classification|images|opencv|pytorch|onnx)\b/,
      title: 'Computer vision projects',
      body: 'Explore object detection on road images, supervised face matching, or how on-device image classification fits into a Flutter app.',
      projects: ['ml-traffic', 'ml-face', 'quit-must'],
    },
    {
      terms: /\b(flutter|mobile|android|ios|shipped|published apps)\b/,
      title: 'Flutter and mobile work',
      body: 'Sukuk Capital shows investment, wallet, and payment workflows. Quit Must integrates on-device image classification. The mobile collection includes store links and details about my contributions.',
      projects: ['sukuk-capital', 'quit-must'],
      links: [['All mobile work', '#mobile']],
    },
    {
      terms: /\b(backend|web|payment\w*|api|integrat\w*)\b/,
      title: 'Web and backend work',
      body: 'My work includes API integrations, payment and banking flows, and scheduled backend jobs. Sukuk Capital and Kynami show how that work fits into real apps.',
      projects: ['sukuk-capital', 'kynami'],
      links: [['Services', '#services']],
    },
    {
      terms: /\b(skill\w*|tech stack|technolog\w*|python|dart|typescript|scikit learn|train\w*|evaluation|model\w*|ai|machine learning|ml|data science|project\w*|github|source code)\b/,
      title: 'Tools and projects',
      body: 'I use Python, scikit-learn, and PyTorch in the machine learning projects, and Flutter and Dart in mobile work. The individual project pages include their stack, workflow, and available source code.',
      links: [['Machine learning', '#work'], ['Mobile engineering', '#mobile']],
    },
    {
      terms: /\b(who|about|farhan|experience|background|based|location|pakistan)\b/,
      title: 'About Farhan',
      body: 'I’m a software engineer based in Pakistan with more than four years of experience building and shipping production software. My portfolio brings together applied machine learning and mobile engineering.',
      links: [['About Farhan', '#about']],
    },
  ];

  function normalize(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  window.setupPortfolioGuide = (projects, openProject) => {
    const guide = document.getElementById('portfolio-guide');
    if (!guide) return;
    const form = guide.querySelector('#guide-form');
    const input = guide.querySelector('#guide-input');
    const result = guide.querySelector('#guide-result');
    const byId = new Map(projects.map(project => [project.id, project]));

    function projectLink(project) {
      const url = new URL(location.pathname, location.origin);
      url.searchParams.set('project', project.id);
      url.hash = project.category === 'AI & Data' ? 'work' : 'mobile';
      return [project.title, `${url.pathname}${url.search}${url.hash}`, project.id];
    }

    function findAnswer(query) {
      const padded = ` ${query} `;
      const matches = projects.filter(project => {
        const terms = [normalize(project.title), ...(aliases[project.id] || [])];
        return terms.some(term => padded.includes(` ${term} `) || padded.includes(` ${term}s `));
      });
      if (matches.length === 1) {
        const [project] = matches;
        const [, url, id] = projectLink(project);
        return {
          title: project.title,
          body: `${project.description} ${project.detail}`,
          links: [['Open project', url, id]],
        };
      }
      if (matches.length > 1) {
        return {
          title: 'Matching projects',
          body: 'Open a project to see its workflow, results, and available source.',
          links: matches.map(projectLink),
        };
      }
      return topics.find(item => item.terms.test(query)) || {
        title: 'Explore the portfolio',
        body: 'Try a project name or ask about forecasting, computer vision, Flutter, or working together.',
        links: [['AI projects', '#work'], ['Mobile projects', '#mobile'], ['Contact Farhan', '#contact']],
      };
    }

    function submit() {
      const answer = findAnswer(normalize(input.value));
      const heading = document.createElement('h3');
      heading.textContent = answer.title;
      const body = document.createElement('p');
      body.textContent = answer.body;
      const links = document.createElement('div');
      links.className = 'guide-answer-links';
      const related = (answer.projects || []).map(id => byId.get(id)).filter(Boolean);
      for (const [label, url, id] of [...related.map(projectLink), ...(answer.links || [])]) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        if (id) link.dataset.guideProject = id;
        links.append(link);
      }
      result.replaceChildren(heading, body, links);
    }

    form.addEventListener('submit', event => {
      event.preventDefault();
      if (input.value.trim()) submit();
    });
    for (const button of guide.querySelectorAll('.guide-prompts button')) {
      button.addEventListener('click', () => {
        input.value = button.textContent;
        submit();
      });
    }
    result.addEventListener('click', event => {
      const link = event.target.closest('a[data-guide-project]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const project = byId.get(link.dataset.guideProject);
      if (!project) return;
      event.preventDefault();
      openProject(project, link);
    });
    guide.hidden = false;
  };
})();
