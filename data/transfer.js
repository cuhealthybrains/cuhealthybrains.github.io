// Each paperUrl matches a publication URL in data/publications.js.
window.transferData = [
  {
    "title": "Disentangling Speakers in Multi-Talker Speech Recognition with Speaker-Aware CTC",
    "authors": "Jiawen Kang, Lingwei Meng, Mingyu Cui, Yuejiao Wang, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2025,
    "date": "April 2025",
    "url": "https://github.com/kjw11/Speaker-Aware-CTC",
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
    "url": "https://github.com/cuhealthybrains/mw_fMRI_brain_language_function.git",
    "unavailable": true,
    "paperUrl": "assets/papers/2024-16-wang-naturalistic-language-related-movie-watching-fmri.pdf"
  },
  {
    "title": "Empowering Whisper as a Joint Multi-Talker and Target-Talker Speech Recognition System",
    "authors": "Lingwei Meng, Jiawen Kang, Yuejiao Wang, Helen Meng",
    "year": 2024,
    "date": "September 2024",
    "url": "https://github.com/cuhealthybrains/Whisper-Sidecar.git",
    "unavailable": true,
    "alternativeUrl": "https://github.com/LingweiMeng/Whisper-Sidecar",
    "paperUrl": "assets/papers/2024-18-meng-empowering-whisper-as-a-joint-multi.pdf"
  },
  {
    "title": "Empowering Whisper as a Joint Multi-Talker and Target-Talker Speech Recognition System for CU-Marvel",
    "authors": "Lingwei Meng, Jiawen Kang, Yuejiao Wang, Helen Meng",
    "year": 2024,
    "date": "September 2024",
    "url": "https://github.com/cuhealthybrains/Whisper-Sidecar-CU",
    "variant": "CU-MARVEL",
    "unavailable": true,
    "paperUrl": "assets/papers/2024-18-meng-empowering-whisper-as-a-joint-multi.pdf"
  },
  {
    "title": "Cross-Speaker Encoding Network for Multi-Talker Speech Recognition",
    "authors": "Jiawen Kang, Lingwei Meng, Mingyu Cui, Haohan Guo, Xixin Wu, Xunying Liu, Helen Meng",
    "year": 2024,
    "date": "April 2024",
    "url": "https://github.com/cuhealthybrains/CSENet-ASR.git",
    "unavailable": true,
    "alternativeUrl": "https://github.com/kjw11/CSENet-ASR",
    "paperUrl": "assets/papers/2024-25-kang-cross-speaker-encoding-network-for-multi.pdf"
  },
  {
    "title": "Discriminative Speaker Representation Via Contrastive Learning With Class-Aware Attention In Angular Space",
    "authors": "Zhe Li, Man-Wai Mak, Helen Meng",
    "year": 2023,
    "date": "June 2023",
    "url": "https://github.com/cuhealthybrains/SupMarginCon.git",
    "alternativeUrl": "https://github.com/lizhepolyu/SupMarginCon",
    "unavailable": true,
    "paperUrl": "assets/papers/2023-37-li-discriminative-speaker-representation-via-contrastive-learning.pdf"
  },
  {
    "title": "A Sidecar Separator Can Convert a Single-Talker Speech Recognition System to a Multi-Talker One",
    "authors": "Lingwei Meng, Jiawen Kang, Mingyu Cui, Yuejiao Wang, Xixin Wu, Helen Meng",
    "year": 2023,
    "date": "June 2023",
    "url": "https://github.com/cuhealthybrains/Sidecar",
    "unavailable": true,
    "paperUrl": "assets/papers/2023-36-meng-a-sidecar-separator-can-convert-a.pdf"
  },
  {
    "title": "Audio-visual multi-channel speech separation, dereverberation and recognition",
    "authors": "Guinan Li, Jianwei Yu, Jiajun Deng, Xunying Liu, Helen Meng",
    "year": 2022,
    "date": "May 2022",
    "url": "https://github.com/cuhealthybrains/AV_Sep_Dereverb_Recog.git",
    "unavailable": true,
    "paperUrl": "assets/papers/2022-46-li-audio-visual-multi-channel-speech-separation.pdf"
  },
  {
    "title": "Dual Dropout Ranking of Linguistic Features for Alzheimer’s Disease Recognition",
    "authors": "Xiaoquan Ke, Man-Wai Mak, Jinchao Li, Helen M. Meng",
    "year": 2021,
    "date": "December 2021",
    "url": "https://github.com/cuhealthybrains/dual-dropout-ranking.git",
    "unavailable": true,
    "alternativeUrl": "https://github.com/kexquan/dual-dropout-ranking",
    "paperUrl": "assets/papers/2021-52-ke-dual-dropout-ranking-of-linguistic-features.pdf"
  }
];

window.trialData = {
  "title": "Community trial in the Jockey Club Charles Kao Brain Health Services mobile vehicle",
  "url": "https://www.facebook.com/CharlesKaoFdn/posts/944613438936900/"
};

// Attach each verified link to its paper in the publication archive.
// For other entries, offer an enquiry without assuming private access is available.
window.codeAccess = function (record) {
  const repository = record.url.split('/').pop().replace(/\.git$/, '');
  const publicUrl = record.alternativeUrl || (!record.unavailable && record.url);
  if (publicUrl) {
    const source = record.alternativeUrl ? 'Author’s code' : 'GitHub';
    return { url: publicUrl, label: source + ' · ' + repository, isPublic: true };
  }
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
