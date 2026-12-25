export const llms = (origin: string) =>
  new Response(
    `# bag

> What people earn in Sweden, by job, place and years at work. Pay is a month before tax in Swedish kronor.

People write their own pay, without names. Official numbers from SCB stand beside them.

- [All jobs](${origin}/): normal pay, the spread, and a table of every job
- One job: ${origin}/job/{job}, for example ${origin}/job/sjukskoterska
- One kind of work: ${origin}/work/{kind}, for example ${origin}/work/healthcare
`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  )
