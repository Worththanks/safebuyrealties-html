// assets/js/database.js — YOUR NEW BRAIN
class SafeBuyDB {
  constructor() {
    this.basePath = '/data/';
    this.cache = {};
  }

  async load(file) {
    if (this.cache[file]) return this.cache[file];
    const res = await fetch(this.basePath + file);
    const data = res.ok ? await res.json() : [];
    this.cache[file] = data;
    return data;
  }

  async save(file, data) {
    this.cache[file] = data;
    console.log(`Updated ${file}:`, data);
    // For live sites: use Netlify Functions later
    // For now: auto-download updated file
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = file; a.click();
    URL.revokeObjectURL(url);
  }

  async submitProperty(prop, images = []) {
    const props = await this.load('properties.json');
    const newProp = {
      id: 'PROP-' + Date.now(),
      ...prop,
      images,
      status: 'pending',
      submittedAt: new Date().toISOString()
    };
    props.push(newProp);
    await this.save('properties.json', props);
    this.confetti();
    return newProp;
  }

  async getApprovedProperties() {
    const props = await this.load('properties.json');
    return props.filter(p => p.status === 'approved' || p.status === 'sold');
  }

  async getPendingProperties() {
    const props = await this.load('properties.json');
    return props.filter(p => p.status === 'pending');
  }

  confetti() {
    if (typeof confetti !== 'undefined') {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  }

  async exportAll() {
    const db = {
      exportedAt: new Date().toISOString(),
      properties: await this.load('properties.json'),
      buyers: await this.load('buyers.json'),
      sellers: await this.load('sellers.json'),
      transactions: await this.load('transactions.json'),
      config: await this.load('config.json')
    };
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'safebuy-complete-backup.json'; a.click();
  }
}

window.DB = new SafeBuyDB();