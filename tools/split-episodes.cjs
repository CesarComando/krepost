// Run after changing film/episodes.js. Keep the original as a fallback for older players.
const fs = require('node:fs'), path = require('node:path');
const film = path.join(__dirname, '../film');
const data = fs.readFileSync(path.join(film, 'episodes.js'), 'utf8');
const {series, art} = require('node:vm').runInNewContext(data+';({series,art})');
const codes = 'ru lv en de pl lt fr es et cs it zh ar'.split(' ');
fs.mkdirSync(path.join(film,'texts'), {recursive:true});
for (const [index, code] of codes.entries()) {
  const episodes = series.map(({rows,short,tracks,...meta}) => {
    const scenes = (short[code] || rows).map(([a,b,text,...rest]) =>
      [a,b,typeof text==='string' ? text : text[index],...rest]);
    if (!tracks[index]?.length || scenes.some(row=>!row[2])) throw Error(code+' '+meta.i);
    return {...meta,rows:scenes,tracks:{[index]:tracks[index]}};
  });
  fs.writeFileSync(path.join(film,'texts',code+'.json'),JSON.stringify({episodes,art})+'\n');
}
