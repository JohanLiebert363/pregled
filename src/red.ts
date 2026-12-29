/** Red za jedno mesto: ko dobije mesto drži ga dok ga ne oslobodi, a ostali čekaju redom. */
export function makeQueue() {
  let owner: object | null = null;
  let wait: { id: object; go: () => void }[] = [];
  const next = () => { const n = wait.shift(); if (n) { owner = n.id; n.go(); } };
  return {
    ask(id: object, go: () => void) {
      if (owner === id) return go();
      wait = [...wait.filter(w => w.id !== id), { id, go }];
      if (!owner) next();
    },
    /** Oslobađa mesto, ili odustaje od čekanja. Može da se pozove više puta. */
    free(id: object) {
      wait = wait.filter(w => w.id !== id);
      if (owner === id) { owner = null; next(); }
    },
  };
}
