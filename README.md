# Shaurya Jain: Portfolio

My personal site as an AI engineer: agentic LLM systems, retrieval, fine-tuning and evaluation.

**AI that shows its work.** Every project on the site has an animated product demo, a case study and the numbers from its own eval runs.

## What's inside

| Page | What it is |
|---|---|
| `index.html` | Home: projects with live mock demos, internships, eval numbers, writing, contact |
| `work/*.html` | Case studies: Paper2Signal, AI Business Analyst, Veritas AI, Fake News Checker, CurriculumGuard |
| `resume.html` | Résumé as a web page, with a PDF download (`Shaurya_Jain_Resume.pdf`) |
| `assets/` | Shared styles (`site.css`), page behaviour (`site.js`) and the demo engine (`demos.js`) |

It's a plain static site with no build step and no framework. The only external dependencies are Google Fonts and three.js (loaded from a CDN for the hero).

## Run it locally

Open `index.html` in a browser. To serve it instead:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Notes

- The product demos are animated mock-ups built from each project's README examples, and they are labelled "Mock demo" or "Illustration". A real screen recording placed at `media/<id>.webm` or `media/<id>.mp4` replaces the mock automatically.
- Every number on the site comes from the linked repository's own evaluation runs.

## Links

- GitHub: [Shau-19](https://github.com/Shau-19)
- LinkedIn: [shaurya-jain-962aba326](https://www.linkedin.com/in/shaurya-jain-962aba326/)
- Medium: [@jainshaurya19](https://medium.com/@jainshaurya19)
