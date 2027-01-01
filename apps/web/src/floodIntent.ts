// Supervised nearest-centroid classifier. Each row supplies labelled utterances.
const training = {
  bag: ['pack my bag', 'emergency kit supplies', 'documents medicine food clothes', 'packing checklist', 'isi beg kecemasan', 'kit bekalan', 'dokumen ubat makanan pakaian', 'bawa apa'],
  children: ['children safety', 'protect kids', 'child near drains', 'baby toddler', 'keselamatan kanak kanak', 'jaga anak kecil', 'bayi', 'budak main air'],
  electricity: ['electricity safety', 'electrical appliances', 'power cables wires', 'switch sockets', 'peralatan elektrik', 'bekalan kuasa', 'kabel wayar', 'suis soket'],
  evacuate: ['evacuation orders', 'evacuate', 'leaving for shelter', 'relief centre instructions', 'arahan berpindah', 'pemindahan', 'pindah ke pps', 'keluar rumah'],
  guidance: ['prepare', 'preparation', 'preparedness', 'before flooding', 'persediaan', 'bersedia', 'sebelum banjir', 'persiapan keluarga'],
};

function terms(input: string) {
  return new Set(input.toLowerCase().match(/[a-z]+/g)?.filter(
    word => !/^(my|apa|ke|air|safety|near|banjir|flooding|emergency|kecemasan|home|rumah|main|leave|centre|power|bawa|jaga)$/.test(word)
  ));
}

const centroids = Object.entries(training).map(([topic, examples]) => {
  const counts = new Map<string, number>();
  for (const example of examples) {
    for (const term of terms(example)) counts.set(term, (counts.get(term) ?? 0) + 1);
  }
  const norm = Math.hypot(...counts.values());
  return { topic, counts, norm };
});

export function classify(input: string) {
  if (/\b(trapped|drowning|stranded|terperangkap|lemas|terkandas|sos|rescue me|help me|tolong saya|999)\b/i.test(input)) return 'emergency';
  if (/\b(now|today|open|nearest|where|route|forecast|level|current|sekarang|terkini|mana|terdekat|laluan|ramalan|dibuka|paras)\b/i.test(input)) return 'unknown';
  const words = terms(input);
  const scores = centroids.map(({ topic, counts, norm }) => ({
    topic,
    score: [...words].reduce((sum, word) => sum + (counts.get(word) ?? 0), 0) / norm,
  })).filter(item => item.score > 0).sort((a,b) => b.score - a.score);
  if (scores[1] && scores[0] && scores[1].score >= scores[0].score * 0.7) return 'guidance';
  return scores[0]?.topic ?? 'unknown';
}
