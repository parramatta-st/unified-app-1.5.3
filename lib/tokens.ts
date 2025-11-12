type PronounSet = {
  they: string; them: string; their: string; theirs: string; themself: string;
  They: string; Them: string; Their: string; Theirs: string; Themself: string;
};

function pronounsFromString(raw?:string): PronounSet{
  const p = (raw||'').toLowerCase().trim();
  // Map common patterns, default she/her if missing
  let they='they', them='them', their='their', theirs='theirs', themself='themself';
  if (p.includes('she')) { they='she'; them='her'; their='her'; theirs='hers'; themself='herself'; }
  else if (p.includes('he')) { they='he'; them='him'; their='his'; theirs='his'; themself='himself'; }
  else if (p.includes('they')) { they='they'; them='them'; their='their'; theirs='theirs'; themself='themself'; }
  // Capitalised forms
  const cap = (s:string)=> s.slice(0,1).toUpperCase()+s.slice(1);
  return { they, them, their, theirs, themself, They:cap(they), Them:cap(them), Their:cap(their), Theirs:cap(theirs), Themself:cap(themself) };
}

// Always singular verbs by request
const verbs = { 'is_are':'is', 'has_have':'has', 'does_do':'does' };

export function renderTemplate(tmpl:string, ctx:{name:string; topic?:string; pronouns?:string}){
  const P = pronounsFromString(ctx.pronouns);
  const dict:Record<string,string> = {
    name: ctx.name || '',
    topic: ctx.topic || '',
    they: P.they, them:P.them, their:P.their, theirs:P.theirs, themself:P.themself,
    They: P.They, Them: P.Them, Their:P.Their, Theirs:P.Theirs, Themself:P.Themself,
    is_are: verbs.is_are, has_have: verbs.has_have, does_do: verbs.does_do
  };
  return tmpl.replace(/\{([A-Za-z_]+)\}/g, (_,k)=> dict[k] ?? `{${k}}`);
}

export function subjectLine(student:string, subject?:string, topic?:string){
  const parts = [student];
  if (subject) parts.push(subject);
  if (topic) parts.push(topic);
  return parts.join(' — ');
}
