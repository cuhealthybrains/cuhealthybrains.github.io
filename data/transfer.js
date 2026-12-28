// Use the publication’s exact URL as paperUrl. Variants can share the same paper.
// Set label to describe a specific release. The default is "Source code".
window.transferData = [
  {
    "title": "TrajLift: Lifting Memory Recall Trajectories with Latency-Modulated Heat Diffusion",
    "authors": "Jiawen Kang, Jinchao Li, Mingyu Cui, Junan Li, Xixin Wu, Helen Meng",
    "year": 2026,
    "date": "December 2026",
    "url": "https://github.com/cuhealthybrains/TrajLift",
    "label": "Synthetic experiments",
    "paperUrl": "assets/papers/2026-01-kang-trajlift-lifting-memory-recall-trajectories-with.pdf"
  },
  {
    "title": "Disentangling Speakers in Multi-Talker Speech Recognition with Speaker-Aware CTC",
    "authors": "Jiawen Kang, Lingwei Meng, Mingyu Cui, Yuejiao Wang, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2025,
    "date": "April 2025",
    "url": "https://github.com/cuhealthybrains/Speaker-Aware-CTC",
    "paperUrl": "https://ieeexplore.ieee.org/document/10888841"
  },
  {
    "title": "Large Language Model Can Transcribe Speech in Multi-Talker Scenarios with Versatile Instructions",
    "authors": "Lingwei Meng, Shujie Hu, Jiawen Kang, Zhaoqing Li, Yuejiao Wang, Wenxuan Wu, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2025,
    "date": "April 2025",
    "url": "https://github.com/cuhealthybrains/MT-LLM",
    "paperUrl": "assets/papers/2025-12-meng-large-language-model-can-transcribe-speech.pdf"
  },
  {
    "title": "Naturalistic Language-related Movie-Watching fMRI Task for Detecting Neurocognitive Decline and Disorder",
    "authors": "Yuejiao Wang, Xianmin Gong, Xixin Wu, Patrick Wong, Helene Fung, Man Wai Mak, Helen Meng",
    "year": 2024,
    "date": "November 2024",
    "url": "https://github.com/cuhealthybrains/mw_fMRI_brain_language_function",
    "label": "Analysis code",
    "paperUrl": "assets/papers/2024-16-wang-naturalistic-language-related-movie-watching-fmri.pdf"
  },
  {
    "title": "Empowering Whisper as a Joint Multi-Talker and Target-Talker Speech Recognition System",
    "authors": "Lingwei Meng, Jiawen Kang, Yuejiao Wang, Zengrui Jin, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2024,
    "date": "September 2024",
    "url": "https://github.com/cuhealthybrains/Whisper-Sidecar",
    "paperUrl": "assets/papers/2024-18-meng-empowering-whisper-as-a-joint-multi.pdf"
  },
  {
    "title": "Empowering Whisper as a Joint Multi-Talker and Target-Talker Speech Recognition System",
    "authors": "Lingwei Meng, Jiawen Kang, Yuejiao Wang, Zengrui Jin, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2024,
    "date": "September 2024",
    "url": "https://github.com/cuhealthybrains/Whisper-Sidecar-CU",
    "variant": "CU-MARVEL",
    "label": "CU-MARVEL code",
    "paperUrl": "assets/papers/2024-18-meng-empowering-whisper-as-a-joint-multi.pdf"
  },
  {
    "title": "Cross-Speaker Encoding Network for Multi-Talker Speech Recognition",
    "authors": "Jiawen Kang, Lingwei Meng, Mingyu Cui, Haohan Guo, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2024,
    "date": "April 2024",
    "url": "https://github.com/cuhealthybrains/CSENet-ASR",
    "paperUrl": "assets/papers/2024-25-kang-cross-speaker-encoding-network-for-multi.pdf"
  },
  {
    "title": "Discriminative Speaker Representation via Contrastive Learning with Class-Aware Attention in Angular Space",
    "authors": "Zhe Li, Man-Wai Mak, Helen Meng",
    "year": 2023,
    "date": "June 2023",
    "url": "https://github.com/cuhealthybrains/SupMarginCon",
    "paperUrl": "assets/papers/2023-37-li-discriminative-speaker-representation-via-contrastive-learning.pdf"
  },
  {
    "title": "A Sidecar Separator Can Convert a Single-Talker Speech Recognition System to a Multi-Talker One",
    "authors": "Lingwei Meng, Jiawen Kang, Mingyu Cui, Yuejiao Wang, Xixin Wu, Helen Meng",
    "year": 2023,
    "date": "June 2023",
    "url": "https://github.com/cuhealthybrains/Sidecar",
    "paperUrl": "assets/papers/2023-36-meng-a-sidecar-separator-can-convert-a.pdf"
  },
  {
    "title": "Audio-visual multi-channel speech separation, dereverberation and recognition",
    "authors": "Guinan Li, Jianwei Yu, Jiajun Deng, Xunying Liu, Helen Meng",
    "year": 2022,
    "date": "May 2022",
    "url": "https://github.com/cuhealthybrains/AV_Sep_Dereverb_Recog",
    "label": "Related code",
    "paperUrl": "assets/papers/2022-46-li-audio-visual-multi-channel-speech-separation.pdf"
  },
  {
    "title": "Dual Dropout Ranking of Linguistic Features for Alzheimer’s Disease Recognition",
    "authors": "Xiaoquan Ke, Man-Wai Mak, Jinchao Li, Helen M. Meng",
    "year": 2021,
    "date": "December 2021",
    "url": "https://github.com/cuhealthybrains/dual-dropout-ranking",
    "paperUrl": "assets/papers/2021-52-ke-dual-dropout-ranking-of-linguistic-features.pdf"
  }
];

// Software is a view of the existing papers. Keep each paper's publication type.
window.paperSoftware = (() => {
  const byPaper = new Map();
  for (const record of window.transferData) {
    if (!record.paperUrl) continue;
    if (!byPaper.has(record.paperUrl)) byPaper.set(record.paperUrl, []);
    byPaper.get(record.paperUrl).push(record);
  }
  const linksFor = paper => byPaper.get(paper.url) || [];
  const isPublic = record => record.url && !record.unavailable;

  function matches(paper, filter) {
    if (filter === 'Software') return linksFor(paper).some(isPublic);
    return !filter || paper.type === filter;
  }

  function summary(papers) {
    const urls = new Set(papers.flatMap(linksFor).filter(isPublic).map(record => record.url));
    return papers.length + (papers.length === 1 ? ' paper' : ' papers') + ' · ' +
      urls.size + (urls.size === 1 ? ' repository' : ' repositories');
  }
  return {linksFor, matches, summary};
})();

// Set unavailable to true to offer an email enquiry instead of a public link.
window.codeAccess = function (record) {
  if (!record.unavailable) {
    return { url: record.url, label: record.label || 'Source code', isPublic: true };
  }
  const repository = record.url.split('/').pop().replace(/\.git$/, '');
  const subject = 'Code access request for ' + repository;
  const message = [
    'Dear Prof. Meng,', '',
    'Could you let me know whether access to ' + repository + ' is possible and how I can apply?',
    '', 'Related research', record.title, '', 'Thank you.'
  ].join('\r\n');
  const label = record.variant ? 'Request code access by email · ' + record.variant : 'Request code access by email';
  return {
    url: 'mailto:hmmeng@se.cuhk.edu.hk?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message),
    label, isPublic: false
  };
};
