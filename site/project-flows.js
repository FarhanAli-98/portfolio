(() => {
  const path = (label, scope, steps) => ({ label, scope, steps });
  const step = (label, kind, detail, output, options = {}) => ({ label, kind, detail, output, ...options });
  const branch = (label, detail, target) => ({ label, detail, target });

  window.PORTFOLIO_FLOWS = {
    'ml-crop': [
      path('Forecast a harvest', 'From a historical yield record to the next national cereal-yield estimate.', [
        step('Load harvest history', 'Input', 'Choose a country and year from the saved cases or supply the form values directly.', 'Three recent annual yields, a five-year mean, and a five-year change.', { visual: 0 }),
        step('Validate yield values', 'Decision', 'Check the number of fields, finite values, and non-negative yield observations.', 'Valid annual values in kilograms per hectare.', {
          branches: [branch('Missing or invalid value', 'The form reports the issue before scoring. Correct the inputs and submit again.', 'Load harvest history')],
        }),
        step('Build lag features', 'Model', 'Compute the latest year-over-year change and combine it with the supplied lags and five-year trend.', 'The feature vector expected by Ridge regression.', { visual: 1 }),
        step('Estimate yield and range', 'Model', 'Compute the point estimate and add residual bounds calibrated on earlier years.', 'For Pakistan in 2024, 3,624 kg/ha with a range of 3,210–3,951 kg/ha.', { visual: 2 }),
        step('Compare with actual yield', 'Output', 'Check the estimate against the recorded harvest in the held-out chart.', 'The recorded Pakistan yield for 2024 was 3,621 kg/ha.', { visual: 2 }),
      ]),
      path('Train and evaluate', 'The forecast is evaluated on country-years later than the training and calibration periods.', [
        step('Read annual yields', 'Data', 'Load World Bank and FAO cereal yield observations for the selected countries.', 'A chronological yield history per country.'),
        step('Build five-year windows', 'Data', 'Use only years before the target harvest to form each training row.', 'A table of prior-year features and next-year targets.', {
          branches: [branch('History has a gap', 'Skip that country-year when its five preceding observations are incomplete. Continue with the next target year.')],
        }),
        step('Fit and calibrate', 'Model', 'Train Ridge through 2013, then estimate the residual bounds on 2014–2018 observations.', 'Coefficients and an empirical prediction interval.'),
        step('Compare with a baseline', 'Decision', 'Evaluate the later 2019–2024 holdout against carrying forward the prior observed yield.', '235 kg/ha mean absolute error versus 284 kg/ha for the baseline.'),
        step('Save model evidence', 'Output', 'Export the fitted model, time boundaries, metrics, and selected historical cases.', 'A JSON model artifact and reproducible holdout evidence.'),
      ]),
    ],
    'ml-energy': [
      path('Forecast the next hour', 'Estimate household appliance demand in watt-hours and compare it with a recorded hour.', [
        step('Enter recent readings', 'Input', 'Load a recorded household case or enter earlier usage, temperatures, and the hour and weekday to predict.', 'A set of lagged usage and temperature inputs.', { visual: 0 }),
        step('Check inputs', 'Decision', 'Validate the usage fields, hour of day, and weekday before running the model.', 'A valid hour from 0–23 and weekday from 0–6.', {
          branches: [branch('Missing or invalid input', 'The app shows the validation message. Correct the entries and try the forecast again.', 'Enter recent readings')],
        }),
        step('Encode the time features', 'Model', 'Turn the hour and weekday into cyclical signals and add a weekend indicator.', 'Prior readings plus time features suited to the fitted model.', { visual: 1 }),
        step('Forecast demand', 'Model', 'Use Ridge coefficients to estimate demand and apply bounds from earlier residuals.', '805 Wh with an estimated range of 497–1,238 Wh in the displayed holdout case.', { visual: 2 }),
        step('Check against the meter', 'Output', 'Compare the estimate and range with the later recorded appliance usage.', 'The meter recorded 1,080 Wh for that holdout hour.', { visual: 2 }),
      ]),
      path('Prepare and evaluate', 'The time split keeps later readings out of training and calibration.', [
        step('Read household records', 'Data', 'Load ten-minute appliance and temperature readings from the UCI household dataset.', 'Time-stamped energy and temperature records.'),
        step('Aggregate complete hours', 'Data', 'Add six appliance observations per hour, average temperatures, and form lagged features.', 'An hourly series with one prediction target per complete row.', {
          branches: [branch('An hour is incomplete', 'Mark the hour as missing and exclude any training row whose required lag is unavailable.')],
        }),
        step('Fit and calibrate', 'Model', 'Fit on the first 65% of observations and calibrate residual bounds on the next 15%.', 'A fitted model with a range based on previous errors.'),
        step('Evaluate the final 20%', 'Decision', 'Compare with the previous-hour baseline using the 624 held-out hours.', '181 Wh mean absolute error versus 188 Wh for the baseline.'),
        step('Export the forecast model', 'Output', 'Save coefficients, residual quantiles, metrics, and recorded cases used by the application.', 'A JSON artifact that loads locally.'),
      ]),
    ],
    'ml-traffic': [
      path('Detect signs in an image', 'From a road photograph to labeled boxes and detection scores.', [
        step('Choose a road photo', 'Input', 'Upload a JPG, PNG, or WebP file, or run the included benchmark scene.', 'A road image for local inference.', { visual: 0 }),
        step('Check and resize', 'Decision', 'Read the uploaded photo and resize the RGB input to the network’s 384 × 224 canvas.', 'A normalized input tensor.', {
          branches: [branch('Image cannot be read', 'The application reports why it cannot process the file. Choose another supported image.', 'Choose a road photo')],
        }),
        step('Run the detector', 'Model', 'The exported ONNX model scores locations and predicts the likely sign family.', 'Candidate boxes, confidence scores, and four sign families.', { visual: 1 }),
        step('Filter overlapping boxes', 'Decision', 'Apply the saved confidence threshold and suppress strongly overlapping detections.', 'The remaining candidates, expressed as normalized image coordinates.', {
          branches: [branch('No box meets the threshold', 'Show the image with an empty detection list. Try a clearer road photograph.', 'Choose a road photo')],
        }),
        step('Show detections', 'Output', 'Scale the boxes to the image shown on screen and annotate each with its predicted family and score.', 'The annotated scene and a readable list of detections.', { visual: 2 }),
      ]),
      path('Train and benchmark', 'The project trains on full road scenes and measures detection quality on a separate holdout.', [
        step('Load benchmark scenes', 'Data', 'Read road images and sign boxes from the German Traffic Sign Detection Benchmark.', 'Annotated scenes and normalized boxes grouped by sign family.'),
        step('Split by image blocks', 'Data', 'Keep consecutive images in blocks when creating training, validation, and test splits.', 'Separate sets for fitting, tuning, and final evaluation.'),
        step('Train the CNN', 'Model', 'Learn sign locations, box sizes, and classes on a grid and choose an operating threshold on validation data.', 'A trained detector and score threshold.'),
        step('Match boxes to annotations', 'Decision', 'Score a detection as correct only when the family matches and intersection over union reaches 0.5.', '41.4% precision and 30.1% recall on the held-out scenes.'),
        step('Export model and metrics', 'Output', 'Save the neural network as ONNX and write the threshold and holdout metrics to JSON.', 'A local inference model with documented benchmark limits.'),
      ]),
    ],
    'ml-face': [
      path('Enroll a participant', 'Register a consenting participant using photos processed on the local machine.', [
        step('Submit consent and photos', 'Input', 'Enter a display label and supply two to six photos of the same consenting participant.', 'A labeled set of enrollment images.', { visual: 0 }),
        step('Detect and align a face', 'Decision', 'Use YuNet to locate one suitably sized face, then align it using its five landmarks.', 'An aligned crop for each accepted photo.', {
          visual: 1, branches: [branch('Face cannot be isolated', 'Reject photos with zero or multiple faces, or a face too small to process. Submit clearer photos.', 'Submit consent and photos')],
        }),
        step('Encode and compare photos', 'Model', 'Use SFace to extract normalized embeddings. Compare the enrollment images for consistency before averaging them.', 'One reference vector for the participant.', {
          visual: 2, branches: [branch('Photos are inconsistent', 'Enrollment stops. Retake the images in even light and use photos of the same participant.', 'Submit consent and photos')],
        }),
        step('Save the local profile', 'Data', 'Store the display label, photo count, and reference vector in SQLite. Photos are processed in memory.', 'A private local profile available for matching.', {
          branches: [branch('Name already exists or gallery is full', 'The application preserves existing profiles and reports the reason for rejecting enrollment.')],
        }),
      ]),
      path('Match and manage profiles', 'The gallery supports confident matches, unknown results, and explicit profile deletion.', [
        step('Submit a consented photo', 'Input', 'Provide a new photo and confirm that the participant consents to matching.', 'A photo for local verification.', { visual: 0 }),
        step('Generate a query embedding', 'Model', 'Detect and align the face and encode it using the same YuNet and SFace pipeline.', 'A query vector that can be compared with stored references.', { visual: 2 }),
        step('Check match confidence', 'Decision', 'Compare cosine scores against a 0.50 similarity threshold and a 0.08 lead over the runner-up.', 'A supported identity match or an unknown result.', {
          branches: [branch('Gallery is empty or match is uncertain', 'Return no identity and report the reason instead of guessing.')],
        }),
        step('Show the match result', 'Output', 'Display the matching label and score when the confidence checks pass.', 'An on-screen result.'),
        step('Remove a profile', 'Data', 'Use the gallery’s delete action to remove the selected identity reference from SQLite.', 'The deleted identity is excluded from future matches.'),
      ]),
    ],
    'ml-fashion': [
      path('Rank recommendations', 'The public model uses UCI purchase records. The same workflow accepts a locally trained H&M model.', [
        step('Browse the catalog', 'Screen', 'Filter the catalog and select products of interest.', 'Up to 12 distinct known products from the loaded model.', { visual: 0 }),
        step('Look up similar items', 'Model', 'Read the learned co-purchase neighbors for each selected item and combine their scores.', 'Candidates with ranked relevance scores.', { visual: 1 }),
        step('Complete the ranked list', 'Decision', 'Drop already selected items, keep the strongest recommendations, and fill spare places by popularity.', 'A deduplicated ranked list of up to 12 products.', {
          branches: [branch('No selection or weak item history', 'Use the model’s popularity ordering until personalized candidates are available.')],
        }),
        step('Explain the results', 'Output', 'Display recommended products and link each learned result to its strongest contributing selection.', 'For the silver handbag, the leading results include pink and blue handbags.', { visual: 2 }),
      ]),
      path('Train and validate', 'The published figures use UCI Online Retail. H&M training requires separately authorized files.', [
        step('Load transactions and catalog', 'Data', 'Read UCI purchase records or the H&M catalog and transaction CSVs configured locally.', 'Dated purchases with catalog identifiers.'),
        step('Separate past and future', 'Data', 'Clean duplicate events and use a date cutoff to keep later purchases for evaluation.', 'Training records and later shopper histories.', {
          branches: [branch('Too little catalog history', 'Training stops if fewer than two products meet the minimum purchase requirement.')],
        }),
        step('Learn item affinities', 'Model', 'Build a sparse shopper-item matrix and score neighbors with regularized cosine similarity.', 'Item similarity scores and popularity ranks.'),
        step('Compare with popularity', 'Decision', 'Evaluate later purchases among eligible shoppers using recall at 12.', '43.4% recall on the UCI holdout versus 46.8% for popularity.'),
        step('Publish the model artifact', 'Output', 'Export the items, neighbors, popularity ordering, and metrics to JSON.', 'A portable item model that does not include raw shopper histories.'),
      ]),
    ],
    'ml-transaction-review': [
      path('Score a transaction', 'From one synthetic wallet transaction to a queue decision and its explanation.', [
        step('Enter transaction details', 'Input', 'Supply the amount, the account’s typical amount, attempts in the last hour, account age, and whether the device is new.', 'One record in the model’s feature format.'),
        step('Validate the inputs', 'Decision', 'Amounts must be positive and counts nonnegative before anything is scored.', 'A complete numeric feature row.', {
          branches: [branch('Invalid value', 'The CLI exits with the validation message and scores nothing.', 'Enter transaction details')],
        }),
        step('Scale and score', 'Model', 'Apply the fitted scaler and logistic regression to estimate a review probability.', 'For the README example, a 92.7% synthetic review score.'),
        step('Compare with the threshold', 'Decision', 'Queue the record for manual review when the score clears the threshold chosen on the validation window.', 'Manual review, because 92.7% is above the 5.4% threshold.', {
          branches: [branch('Below the threshold', 'The record stays out of the queue. The lab routes samples and makes no transaction decisions.')],
        }),
        step('Explain the score', 'Output', 'Report each scaled feature’s contribution to the log-odds.', 'Amount relative to typical +3.32, recent attempts +1.88, new device +1.54, account age +0.40.'),
      ]),
      path('Train and evaluate', 'A chronological split keeps later activity out of fitting and threshold selection.', [
        step('Simulate activity', 'Data', 'Generate 3,600 time-ordered records with gradual shifts in device novelty and attempt counts.', 'Labeled synthetic transactions.'),
        step('Fit on the earliest window', 'Model', 'Fit the scaler and logistic regression on the first 2,160 rows.', 'Model coefficients.'),
        step('Set the review budget', 'Decision', 'Choose the score threshold that sends 12% of the 720 validation records to review.', 'A fixed queue threshold.'),
        step('Evaluate untouched records', 'Output', 'Score the final 720 records once and report the queue metrics.', '15.6% queued, 9.8% precision, 55.0% recall, and 0.79 ROC AUC.'),
      ]),
    ],
    'ml-delivery-eta': [
      path('Fit, calibrate, test', 'Three chronological phases keep later deliveries out of fitting and calibration.', [
        step('Simulate deliveries', 'Data', 'Generate 2,400 time-ordered deliveries with gradual drift and route-dependent noise.', '1,440 for fitting, 480 for calibration, and 480 for testing.'),
        step('Fit quantile models', 'Model', 'Train gradient-boosted regressors for the 5%, 50%, and 95% quantiles on the earliest deliveries.', 'A point estimate and a raw arrival window.'),
        step('Calibrate the window', 'Model', 'Measure how far the raw window misses on the calibration deliveries and widen it with split conformal prediction.', 'A calibrated window targeting 90% coverage.'),
        step('Check coverage', 'Decision', 'Count how often the actual duration of the final 480 deliveries falls inside the window.', '85% coverage. Drift keeps it below the 90% target.', {
          branches: [branch('Coverage under drift', 'Split conformal calibration does not guarantee nominal coverage when the distribution shifts. The CLI reports the measured value.')],
        }),
        step('Compare with a baseline', 'Output', 'Compare with a historical median plus residual-width baseline on the same deliveries.', '26.9-minute windows and 5.4-minute median error, versus 68.8 and 17.2 minutes.'),
      ]),
    ],
    'ml-inventory-forecast': [
      path('Forecast and reorder', 'From recent demand to a suggested order for one item.', [
        step('Read recent demand', 'Input', 'Take the daily demand history for the item.', 'Lags at 1, 7, 14, and 28 days, rolling means, and weekly signals.'),
        step('Forecast recursively', 'Model', 'Predict tomorrow, feed the prediction back as a lag, and repeat for seven days.', 'Seven non-negative daily forecasts.'),
        step('Size the order', 'Decision', 'Add the forecast to a safety buffer, then subtract on-hand stock and inbound units.', 'An illustrative reorder quantity.', {
          branches: [branch('Stock already covers demand', 'The reorder rounds to zero instead of a negative order.')],
        }),
        step('Show the reorder', 'Output', 'Plot recent demand, the seven forecast days, and the reorder quantity.', 'A 248-unit reorder in the committed run.'),
      ]),
      path('Rolling-origin backtest', 'Each origin fits only on earlier days, so the backtest never sees the future.', [
        step('Choose an origin', 'Data', 'Step through 30 non-overlapping forecast origins.', 'A training cutoff for each origin.'),
        step('Refit on earlier days', 'Model', 'Train the gradient-boosting model on observations before the cutoff.', 'A model for that origin.'),
        step('Score the next week', 'Decision', 'Compare the seven-day forecast with actual demand and with a seasonal-naive forecast.', 'Errors for both methods.'),
        step('Aggregate the errors', 'Output', 'Combine MAE and WAPE over every origin.', 'About 12% WAPE, versus 16% for seasonal-naive.'),
      ]),
    ],
    'ml-nearby-offers': [
      path('Rank offers for a user', 'Retrieve nearby offers, then rank them by learned preference.', [
        step('Locate the user', 'Input', 'Start from the user’s coordinates and category preferences.', 'A user ready for retrieval.'),
        step('Filter candidates', 'Decision', 'Keep active offers within a 5 km Haversine radius.', 'Candidate offers with their distances.', {
          branches: [branch('Nothing in range', 'The candidate list is empty, so no distant offers are recommended.')],
        }),
        step('Score preferences', 'Model', 'Weigh distance, discount, and category preference with the pairwise logistic model.', 'A preference score for every candidate.'),
        step('Return the top five', 'Output', 'Sort by score and show the top five offers and their distances.', 'Offer 7 at 1.1 km ranks first for the example user.'),
      ]),
      path('Evaluate offline', 'Returning and cold-start users are measured separately on held-out data.', [
        step('Simulate sessions', 'Data', 'Generate users, offers, and graded relevance labels.', 'Training sessions and held-out users.'),
        step('Learn from pairs', 'Model', 'Turn each session into pairs of offers with different relevance and fit logistic regression on their differences.', 'Learned feature weights.'),
        step('Compare rankers', 'Decision', 'Score learned, heuristic, and distance-only rankings with NDCG@5 and recall@5.', 'Metrics for 30 returning and 10 cold-start users.'),
        step('Report by segment', 'Output', 'Show the comparison for each user group.', 'Returning: 0.910 learned, 0.886 heuristic, 0.362 distance. Cold start: 0.530, 0.523, 0.422.'),
      ]),
    ],
    'visual-inspection': [
      path('Review a return', 'From uploaded photos to a recorded reviewer decision.', [
        step('Add return photos', 'Input', 'Open the parcel sample, or add an item with up to three views.', 'A return case with its photos.'),
        step('Validate the images', 'Decision', 'Validate and normalize each upload before it is stored.', 'Photos and the return record committed together.', {
          branches: [branch('Unsupported image', 'The form explains the problem and stores nothing. Choose another photo.', 'Add return photos')],
        }),
        step('Analyze photos', 'Model', 'If an API key is configured, the OpenAI adapter returns structured findings and approximate evidence areas.', 'Suggested findings for the reviewer.', {
          branches: [branch('No key or provider error', 'Analysis is a separate action, so the photos remain available for manual review.', 'Record the decision')],
        }),
        step('Record the decision', 'Output', 'The reviewer records the outcome, written atomically to SQLite.', 'An authoritative decision that a late analysis cannot overwrite.'),
      ]),
    ],
    'harborline-help-desk': [
      path('Answer a question', 'Each reply is grounded in one help article or replaced with a clarifying question.', [
        step('Ask a question', 'Input', 'Ask about receipts, bank transfers, support requests, or account safety.', 'A question of up to 500 characters.'),
        step('Rank articles', 'Model', 'Score every article’s title, keywords, and passage with BM25.', 'Candidates ordered by relevance.'),
        step('Check the evidence', 'Decision', 'Require topic-specific terms, enough coverage of the question, and a clear lead over the next article.', 'One article accepted as the source.', {
          branches: [branch('Weak or conflicting match', 'Ask for a more specific question instead of guessing.', 'Ask a question')],
        }),
        step('Quote and cite', 'Output', 'Reproduce the passage verbatim and link to its help article.', 'A grounded answer with its citation.'),
      ]),
    ],
    'giving-ops': [
      path('Process due gifts', 'One scheduler run, from due installments to a reconciled ledger.', [
        step('Find due installments', 'Data', 'Materialize one installment per subscription and due date on the simulated clock.', 'The gifts due now.'),
        step('Persist the attempt', 'Data', 'Write the attempt before calling the gateway, so a crash can resume it.', 'A pending attempt with its own ID.'),
        step('Charge the gateway', 'Service', 'Send the charge with the attempt ID as its idempotency key.', 'A receipt or a decline.', {
          branches: [
            branch('Temporary decline', 'Schedule a retry with bounded exponential backoff.', 'Find due installments'),
            branch('Permanent decline', 'Mark the gift as needing a replacement payment method.'),
          ],
        }),
        step('Settle the ledger', 'Output', 'Commit the receipt to the ledger. Running the scheduler again leaves the totals unchanged.', 'Settled gifts and an updated total.'),
      ]),
      path('Recover after a crash', 'The tests interrupt processing between the gateway receipt and the ledger commit.', [
        step('Gateway records a charge', 'Service', 'The simulated gateway commits a receipt for the attempt.', 'A receipt keyed by the attempt ID.'),
        step('Processing stops', 'Decision', 'The process ends before the ledger commit.', 'A pending attempt with a matching receipt.'),
        step('Reuse the attempt', 'Data', 'The next run picks up the pending attempt instead of creating a new charge.', 'The same idempotency key.'),
        step('Reconcile the receipt', 'Output', 'Settle the gift from the existing receipt.', 'One charge and one ledger entry.'),
      ]),
    ],
    'dispatch-desk': [
      path('Complete a delivery', 'Every action is accepted only from its required status.', [
        step('Add a delivery', 'Input', 'The dispatcher creates a stop with a four-digit recipient code.', 'A pending delivery.'),
        step('Assign a driver', 'Action', 'Assign or change the driver while the delivery is pending or assigned.', 'An assigned delivery.'),
        step('Mark collected', 'Decision', 'Only the assigned driver can record the pickup.', 'A collected delivery.', {
          branches: [branch('Another driver acts', 'The request is rejected and the delivery is unchanged.')],
        }),
        step('Confirm the handoff', 'Decision', 'The assigned driver enters the recipient’s code, checked against a salted digest.', 'A delivered order.', {
          branches: [
            branch('Wrong code', 'The handoff is refused until the matching code is entered.'),
            branch('Failed attempt', 'The driver records a reason. Return to queue clears the assignment.', 'Assign a driver'),
          ],
        }),
        step('Record the activity', 'Output', 'Each status change and its activity entry commit in one transaction.', 'A complete, auditable delivery history.'),
      ]),
    ],
    'grant-desk': [
      path('Migrate and publish', 'From a legacy record to a live page that keeps every old URL working.', [
        step('Import legacy records', 'Input', 'Import a JSON array of up to 50 records, each with a unique legacy path under /funding/.', 'New drafts in the content library.', {
          branches: [
            branch('A record fails validation', 'The whole batch is rejected so nothing half-imports.', 'Import legacy records'),
            branch('Legacy URL already imported', 'That record is skipped on a repeat import.'),
          ],
        }),
        step('Edit and preview', 'Screen', 'Change a draft and preview the public layout, unsaved edits included, in a new tab.', 'A reviewed draft.'),
        step('Validate for publishing', 'Decision', 'Require a category, summary, valid dates, award, eligibility, and application details.', 'A publishable revision.', {
          branches: [branch('Missing field or bad date', 'Publishing is blocked with the reason. A deadline cannot come before the opening date.', 'Edit and preview')],
        }),
        step('Publish with redirects', 'Output', 'Publish the revision. Previous slugs and the legacy path redirect permanently.', 'A live page reachable from every earlier URL.'),
      ]),
    ],
    'sukuk-capital': [
      path('Investment journey', 'Product flow from the published app and the portfolio engineering case study.', [
        step('Browse opportunities', 'Screen', 'Open the investment listings and compare the available Sukuk offerings.', 'An opportunity selected for review.'),
        step('Review offering details', 'Decision', 'Read the offering terms and decide whether to continue with an investment.', 'An informed investment choice.', {
          branches: [branch('Continue exploring', 'Return to the listings to compare other opportunities.', 'Browse opportunities')],
        }),
        step('Fund the wallet', 'Service', 'The Flutter app connects the digital wallet with PayFort and custodian banking workflows.', 'A funding operation handled by the payment and banking integrations.'),
        step('Review portfolio activity', 'Output', 'Open the portfolio and transaction views to inspect positions and activity.', 'A view of the investment account and its recorded transactions.'),
      ]),
      path('Build and release', 'Engineering scope reported in the Sukuk Capital case study.', [
        step('Develop mobile workflows', 'Input', 'Work on the Flutter wallet, portfolio screens, and mobile architecture.', 'Changes to investment and funding workflows.'),
        step('Integrate payment services', 'Service', 'Connect wallet operations to PayFort and custodian bank APIs.', 'Mobile features connected to the payment service boundaries.'),
        step('Coordinate releases', 'Decision', 'Work with engineering and compliance teams on the mobile release process.', 'Changes prepared for release review.', {
          branches: [branch('A change needs follow-up', 'Return to the responsible workflow before releasing.', 'Develop mobile workflows')],
        }),
        step('Maintain release automation', 'Output', 'Use GitHub Actions and Shorebird in the mobile release pipeline.', 'An automated release workflow for the Flutter app.'),
      ]),
    ],
    entertainment: [
      path('Discover and redeem offers', 'Member-facing flow through the published offers and coupons features.', [
        step('Browse the offer feed', 'Screen', 'Open the app to look for dining, shopping, or travel offers.', 'An offer or category to explore.'),
        step('Explore nearby offers', 'Screen', 'Use the map shown in the published app to find offers in the area.', 'An offer selected from the map or feed.'),
        step('Review the offer', 'Decision', 'Read the offer details before choosing whether to redeem it.', 'An offer ready for the coupon flow.', {
          branches: [branch('Keep browsing', 'Return to the feed or map to compare other offers.', 'Browse the offer feed')],
        }),
        step('Open coupon redemption', 'Output', 'Continue through the selected offer’s redemption flow in the app.', 'The coupon or redemption view for that offer.'),
      ]),
      path('Offer reliability', 'Development scope from the offers and coupon work described in the portfolio.', [
        step('Review the member path', 'Input', 'Trace the experience from offer discovery into coupon redemption.', 'A specific offer or coupon behavior to develop or fix.'),
        step('Connect app services', 'Service', 'Integrate the app services used by offers and coupons.', 'Connected offer and redemption features.'),
        step('Exercise the workflow', 'Decision', 'Test mobile interactions and investigate reliability problems.', 'A verified change or a reproducible issue.', {
          branches: [branch('A behavior fails verification', 'Fix the affected offer or coupon flow and test it again.', 'Connect app services')],
        }),
        step('Ship fixes', 'Output', 'Support application releases with tested offer and coupon improvements.', 'Updated mobile behavior.'),
      ]),
    ],
    'quit-must': [
      path('On-device classification', 'The published Android app uses an image model in its content-filtering workflow.', [
        step('Process an image', 'Input', 'Start with image input from the on-device content-filtering workflow.', 'An image for local classification.'),
        step('Run the model on the device', 'Model', 'Generate a prediction on the Android device.', 'A classification result that the application can use.'),
        step('Use results for filtering', 'Decision', 'Feed the classification output into the app’s filtering logic.', 'Application behavior informed by the classification result.', {
          branches: [branch('Background processing', 'The integration supports processing in the background as well as showing results on the Flutter screens.')],
        }),
        step('Show the app report', 'Output', 'Review the performance-report screen shown in the published Google Play gallery.', 'An in-app view of filtering activity.'),
      ]),
      path('Integrate the model', 'Implementation scope from the portfolio and the published app listing.', [
        step('Connect model outputs', 'Model', 'Expose prediction results from on-device classification to the application layer.', 'An image-classification result available in Flutter.'),
        step('Support background processing', 'Service', 'Connect model outputs to the app’s background workflow.', 'Predictions that can be used outside the foreground screen.'),
        step('Surface the results', 'Screen', 'Present prediction-related information through Flutter screens.', 'A visible app report alongside the background workflow.'),
      ]),
    ],
    bespokely: [
      path('Guest experience', 'The published Art Hotel app shows one guest experience using the hospitality platform.', [
        step('Open the guest app', 'Screen', 'The guest arrives on the hotel-branded home screen.', 'A starting point for hotel features.'),
        step('Discover guest features', 'Screen', 'Browse the features available in the configured hospitality experience.', 'A feature or service selected by the guest.'),
        step('Choose a guest action', 'Decision', 'Open the relevant feature in the app.', 'A guest-facing screen tied to the selected feature.', {
          branches: [branch('Open the guest assistant', 'The Art Hotel App Store gallery shows the assistant entry alongside the guest home.')],
        }),
        step('Use the selected feature', 'Output', 'Continue within the selected guest experience.', 'A guest-facing feature presented under the hotel’s branding.'),
      ]),
      path('Configure and integrate', 'Portfolio scope covers reusable Flutter components and service integrations.', [
        step('Gather business requirements', 'Input', 'Identify which features are needed for the hospitality experience.', 'A feature set to configure for that guest app.'),
        step('Assemble Flutter components', 'Screen', 'Reuse mobile components across business configurations.', 'A guest interface built with shared components.'),
        step('Connect feature services', 'Service', 'Integrate backend APIs and third-party functionality required by the feature.', 'A connected guest feature.', {
          branches: [branch('Feature needs a payment integration', 'Connect the feature to the relevant payment service within the shared mobile architecture.')],
        }),
        step('Review the configured experience', 'Output', 'The published Art Hotel app shows how one guest-facing configuration is presented.', 'A branded hospitality experience.'),
      ]),
    ],
    letterbird: [
      path('Send a letter or postcard', 'Product flow from Letterbird, published by Slow Things.', [
        step('Choose a recipient', 'Screen', 'Find a pen pal by language or interests, or write to a friend by their ID.', 'A recipient for the letter.'),
        step('Write a message', 'Screen', 'Write a letter and personalize its stationery.', 'A message ready to send.', {
          branches: [branch('Send a postcard instead', 'Choose a postcard design and write a shorter note.')],
        }),
        step('Stamp and send', 'Screen', 'Choose an envelope and a stamp to send the letter.', 'A letter on its way.'),
        step('Wait for delivery', 'Service', 'The app introduces a delay before the letter reaches the recipient’s mailbox.', 'A delivered letter after the wait.'),
        step('Read, reply, and collect', 'Output', 'Open the letter, reply when ready, and collect its stamp or envelope.', 'A conversation and a growing mail collection.'),
      ]),
      path('Use the web mailbox', 'The official product provides a web mailbox and a separate shared-link writing flow.', [
        step('Open Letterbird Web', 'Screen', 'Open the browser mailbox to see the sign-in QR code.', 'A code waiting for the phone app.'),
        step('Pair the session', 'Decision', 'Open Letterbird Web from the phone’s menu and scan the code.', 'A signed-in browser mailbox.', {
          branches: [branch('Sender has no account', 'A sender can use the recipient’s shared letterbird.me link when that recipient accepts letters through it.')],
        }),
        step('Read or compose', 'Screen', 'Use the browser to read, write, or reply.', 'Letters managed from the computer.'),
        step('Deliver to the mailbox', 'Output', 'Letters written on the web follow the same delayed delivery as letters sent in the mobile app.', 'A letter that reaches the recipient when delivery completes.'),
      ]),
    ],
    kynami: [
      path('Donation and subscription', 'Mobile and backend work described in the Kynami case study.', [
        step('Choose a gift', 'Screen', 'Enter the gift details and select whether the donation will repeat.', 'A donation amount and recurrence preference.'),
        step('Start payment', 'Service', 'Submit the gift through the mobile payment flow.', 'A payment operation associated with the donation.'),
        step('Check recurrence', 'Decision', 'Use the donor’s preference to determine whether the gift belongs to an ongoing subscription.', 'A recurring subscription or a single gift.', {
          branches: [branch('One-time gift', 'Record the donation without creating another scheduled installment.')],
        }),
        step('Process due subscriptions', 'Service', 'The TypeScript scheduled service handles due recurring subscriptions.', 'Recurring payment activity for the due cycle.'),
        step('Update the subscription', 'Data', 'Connect payment events back to the subscription record.', 'Subscription activity aligned with recorded payments.'),
      ]),
      path('Retries and recovery', 'Payment retry and recovery behavior shown in the related Giving Ops reference implementation.', [
        step('Find due installments', 'Service', 'Materialize one installment per subscription and due date.', 'A set of installments ready to process.'),
        step('Record the attempt', 'Data', 'Persist the payment attempt before calling the gateway and use its identifier as the idempotency key.', 'A durable attempt that can be resumed safely.'),
        step('Check the gateway result', 'Decision', 'Route the result to settlement, a scheduled retry, or a request for a new payment method.', 'A payment outcome tied to the attempt.', {
          branches: [
            branch('Temporary decline', 'Schedule a retry with bounded backoff, then process it on a later run.', 'Find due installments'),
            branch('Payment method expired', 'Record the need for a replacement method before attempting the payment again.', 'Record the attempt'),
          ],
        }),
        step('Settle and reconcile', 'Output', 'Update the ledger and subscription-facing activity after the receipt is recorded.', 'The settled installment and updated activity.', {
          branches: [branch('Run interrupted after the receipt', 'The next run reuses the pending attempt and reconciles the existing receipt without charging again.', 'Record the attempt')],
        }),
      ]),
    ],
    'devex-delivery': [
      path('Delivery lifecycle', 'Order status and driver confirmation from the case study. Code checks and retries follow the related Dispatch Desk implementation.', [
        step('Open the delivery queue', 'Screen', 'Review a pending delivery and choose the driver responsible for it.', 'An assigned order.'),
        step('Confirm pickup', 'Service', 'The assigned driver records collection and the API updates the order status.', 'A collected delivery attached to the active driver.', {
          branches: [branch('Wrong driver or status', 'In Dispatch Desk, the action is rejected until the responsible driver and expected status match.')],
        }),
        step('Verify handoff', 'Decision', 'The driver confirms the delivery. Dispatch Desk exercises this step with a matching recipient code.', 'An accepted handoff or an order requiring review.', {
          branches: [
            branch('Incorrect recipient code', 'The handoff is rejected. Check the code and submit again.', 'Verify handoff'),
            branch('Delivery attempt fails', 'Record the failure reason and return the delivery to the queue for reassignment.', 'Open the delivery queue'),
          ],
        }),
        step('Record delivery', 'Output', 'Finish the order and show the resulting status in the workflow. Dispatch Desk writes its status and activity together.', 'A completed delivery with an activity record.'),
      ]),
      path('Integrate and release', 'Cross-platform engineering work described in the Devex IT case study.', [
        step('Map order states', 'Input', 'Identify how the mobile app represents orders, driver actions, and delivery confirmation.', 'A sequence of states and actions to connect.'),
        step('Connect the mobile API', 'Service', 'Integrate order status changes, driver updates, and confirmation through the API.', 'Mobile screens connected to delivery state.'),
        step('Test the driver workflow', 'Decision', 'Exercise updates and confirmation across the mobile app before releasing changes.', 'Verified driver workflow changes.', {
          branches: [branch('Status differs from the expected flow', 'Trace the update through the app and API before release.', 'Connect the mobile API')],
        }),
        step('Release the mobile changes', 'Output', 'Ship the verified cross-platform delivery updates.', 'A release that includes the driver flow changes.'),
      ]),
    ],
    'crescent-ledger': [
      path('Deposit and allocate', 'A test deposit moves through validation into the ledger and history.', [
        step('Enter a deposit', 'Screen', 'Open the deposit dialog and enter a test amount.', 'An amount in integer fils.'),
        step('Validate the amount', 'Decision', 'Reject invalid amounts and amounts outside the allowed limits.', 'A valid deposit.', {
          branches: [branch('Invalid amount', 'The dialog explains the problem and the wallet is unchanged.', 'Enter a deposit')],
        }),
        step('Allocate to a holding', 'Action', 'Move part of the cash balance into a sukuk holding.', 'An allocation within the available cash.', {
          branches: [branch('Insufficient funds', 'The allocation is refused and the balance stays the same.')],
        }),
        step('Update the ledger', 'Output', 'Balance, holdings, and history update together and reconcile to the starting balance.', 'A consistent wallet on phone and desktop widths.'),
      ]),
    ],
    'flutter-product-assessment': [
      path('List and delete products', 'Request and state paths from the public Flutter assessment source.', [
        step('Open the product screen', 'Screen', 'The product screen reads its state through a Riverpod provider.', 'A request for product data.'),
        step('Fetch products', 'Service', 'The product data layer uses the Dio network service to fetch results.', 'Product records or a network error.'),
        step('Render product state', 'Decision', 'Show the product list when data loads and surface the loading or error state when appropriate.', 'A product list ready for interaction.', {
          branches: [branch('The request fails', 'Display the error state supplied by the data layer.')],
        }),
        step('Confirm deletion', 'Screen', 'Select a product and review the confirmation dialog before removing it.', 'A confirmed deletion request.', {
          branches: [branch('Cancel removal', 'Close the dialog and leave the product selection unchanged.', 'Render product state')],
        }),
        step('Send the deletion request', 'Service', 'Pass the requested operation through the product repository and Dio data source.', 'A successful response or a reported error.'),
      ]),
      path('Select an environment', 'The repository separates development, staging, and production entry points.', [
        step('Choose an entry point', 'Input', 'Start the app using the entry point for development, staging, or production.', 'The selected application environment.'),
        step('Load configuration', 'Data', 'Use the app configuration associated with that environment.', 'Configuration for the selected build.'),
        step('Initialize the app layer', 'Service', 'Set up the application providers and network service used by the product feature.', 'A configured product repository and state layer.'),
        step('Open the product flow', 'Output', 'Launch the product screen in the configured environment.', 'A product workflow running with the selected settings.'),
      ]),
    ],
  };
})();
