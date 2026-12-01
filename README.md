# nomixee

A portfolio build by using flutter for web.

## Demo

<p>
  <img src="screenshots/portfolio.png">
</p>


### Gallery photography

Project galleries link to the original image and license. The Wikimedia and Pexels photos in `site/assets/gallery` were resized and converted to WebP. The German Traffic Sign Detection Benchmark (GTSDB) road scene appears with both the original view and the portfolio model's bounding boxes. The App Store and Google Play slides display the published store screenshots.

### Permanent project links

The GitHub Pages build generates a static page for each project under `/portfolio/projects/<slug>/`. The current CV links use `?project=<id>` and redirect to these pages. The project pages work without the gallery or homepage scripts and link to the interactive case studies and source.

Keep existing IDs and slugs in `site/project-permalinks.js`, plus the `#work` and `#mobile` anchors, when redesigning the site. Update each project's destination links in `site/projects.js` when the code moves. Run `node scripts/build-project-pages.cjs /tmp/portfolio-project-pages` to check the routes locally.
