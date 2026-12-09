// Colors picked from a name, so a person or circle has the same color everywhere.
const COLORS = ['#0988d0', '#7c5cff', '#12a594', '#f76b15', '#d6409f', '#3e63dd', '#e5484d', '#8e4ec6', '#ca8a04', '#0d9488'];

export const colorFor = (name = '') => {
  let h = 5381;
  for (const c of name) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
};

export const circleColor = colorFor;
