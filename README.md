# Mitchel Carson

[Portfolio](https://mitchelcarson.com) · [Research](https://mitchelcarson.com/research) · [Résumé](https://mitchelcarson.com/resume) · [Contact](https://mitchelcarson.com/contact)

I’m a software engineer, AI researcher and U.S. Air Force veteran in Austin, Texas. I work on streamflow forecasting, reviewable decision systems and software that helps engineers resolve data discrepancies. I’m pursuing an M.S. in Artificial Intelligence at UT Austin, with graduation expected in May 2027.

## Selected work

**[HYDRA–NWM v3.0](https://mitchelcarson.com/projects/hydra-temporal)**

Can HYDRA improve predictions of the most hazardous floods early enough to support meaningful protective action, without creating an unacceptable false-alarm burden?

I compare National Water Model forecasts with river gauge observations. I’m testing how early dangerous floods could be identified, which ones might be missed and how often a forecast would raise a false alarm. The study is ongoing.

[hydramodel.ai](https://www.hydramodel.ai/) has the technical background, interactive results and code for the earlier AGU26 study.

I presented the [AGU26 poster](https://mitchelcarson.com/hydra-agu26.pdf) in San Francisco with research coauthors Mohammad Ali Javidian and William P. Anderson Jr. Dr. Javidian and I also co-designed and co-led an 8.5-hour [workshop on agentic AI in Earth science](https://github.com/Mitchel34/agu26-colab). I received the 2026 Bridges to the Future Fellowship from the American Geophysical Union’s Hydrology Section.

[DirectFlow](https://github.com/Mitchel34/hydra-directflow) predicts discharge directly. [NextGen reforecast software](https://github.com/Mitchel34/nextgen-reforecast-software) supports historical forecast experiments. Each has its own methods, evidence and limits.

At [USAA](https://mitchelcarson.com/projects/usaa-risk-services), I built customer record comparison and synchronization tools. At Ari Integrated Holdings, I built [Harmony’s](https://mitchelcarson.com/projects/harmony) alpha using a state machine, a tamper-evident log and human approval before execution.

## Run the site

The portfolio uses Next.js 16, React 19, TypeScript and Tailwind CSS. Development and verification use Node 24, npm and Google Chrome. The local site, prepared answers and PDF export work without credentials.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To connect optional services, use the names in [the example environment](.env.example) with server-side configuration. The guide uses the OpenAI Responses API for custom questions. The contact form uses Resend. Never commit a local environment file or include a key in client code.

## Update a record

1. Edit the shared [public facts](src/lib/facts.ts) and [portfolio content](src/lib/content.ts). Advance the snapshot version and study review date when the research summary changes. Keep the full profile date aligned with the résumé release. Keep personal verification records out of the repository.
2. Update the relevant evidence and [guide fixtures](tests/chat-evaluation.test.ts). The [knowledge guide](docs/ai-guide-knowledge.md) explains prepared questions, contextual retrieval, exact citations, streamed answers, privacy and failure handling.
3. The [archived scores](src/lib/forecast.ts) verify statements about the [AGU26 experiment](https://github.com/Mitchel34/agu-hydra-streamflow-correction/blob/4a6dc975d1f4b1f908e484aa4813d75a461dc7ce/results/scores_by_lead.csv). Keep those figures separate from HYDRA–NWM v3.0.
4. Edit [résumé entries](scripts/resume-data.ts) and [print styles](scripts/resume.css). The web résumé renders the same entries as the PDF. Run `npm run resume` and inspect the one-page Letter output. The canonical URL is [mitchelcarson_resume.pdf](https://mitchelcarson.com/mitchelcarson_resume.pdf), with a redirect from `/resume.pdf`.

The default build excludes phone details. For a separate private application document, supply a one-line US number through `--phone-file` and an `--output` path. Both must be outside the checkout. The [offline renderer](scripts/build-resume.ts) checks page fit, links and public phone privacy. Byte-for-byte comparison requires the same Chrome version.

## Test and release

```sh
npm run lint
npx tsc --noEmit
npm test
npm run resume -- --check
npm run build
npm run start
```

With the local production server running, use `npm run check:site` and `npm run check:guide` in another terminal. For a different loopback port, set `PORTFOLIO_URL`. Guide browser tests intercept requests and exercise a local streaming fixture, including interruptions and provider outages. The optional `npm run test:live-chat -- --case compare` checks the reviewed HYDRA and DirectFlow comparison offline. See the [verification instructions](docs/ai-guide-knowledge.md#review-and-verification) for paid samples.

Keep spending and access controls in the provider dashboard. The request limiter operates per server instance. The separate administrative budget utility changes provider settings and is outside normal setup and verification.

GitHub uses `master` as its default branch. The December 2026 Vercel configuration names `main` as the production branch, so a merge to `master` creates a preview. Check the current project settings and production alias before a release. Verify the exact merged revision on its preview, promote it to production when authorized, then confirm the domain, revision, PDFs and guide again with production settings.

## Design and assets

The interface uses Geist and IBM Plex with translucent navigation and guide controls. Research text has a solid reading surface. Prepared replies and verified text from the API share a paced word reveal. “Show now” skips playback, and reduced motion displays available text immediately. Motion, contrast, and transparency preferences have fallbacks. The illustrated river landscape was generated for this site. Project illustrations and the optional ASCII stream on the About page are decorative. The study overview links to hydramodel.ai for the technical material.
