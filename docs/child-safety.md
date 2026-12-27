# Child-safety standards

The footer and Security page link to `/{locale}/child-safety/`. The page is public and available
without JavaScript. Edit the text in `messages/{locale}/child-safety.json` and the publication date
in `config/site.json`. The page uses the site support address from the same configuration.

Use the [French standards page](https://www.histae.com/fr/child-safety/) when a declaration asks
for the French public URL. Before submitting in Play Console, verify the live HTTPS page without
a session, confirm the contact inbox is monitored, and check that a test in-app report reaches the
person responsible for handling it. [Google Play child-safety standards](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en)

## Publish an update

Review the four translations, update `policyPages.childSafety.updatedAt` and run the
[export checks](development.md#checks). This page is included in the sitemap.
It uses the [website deployment](deployment.md), separately from the six
[API-backed documents](legal/README.md). Verify both links to the terms and privacy notice.

## Handling a report

1. Monitor the reporting queue and support mailbox. Assign an operator and a backup. If a child
   is in immediate danger, contact the local emergency services.
2. Record the report ID, relevant account or match IDs, dates, reviewer and actions in a restricted
   incident record. Keep private conversations and identifying details out of source control and
   general logs. Do not ask the reporter to download or forward suspected child sexual abuse material.
3. Review the report and use the available moderation controls to restrict access and remove
   violating material. Changing the report status alone applies no moderation action. If the
   available controls cannot remove a private message, restrict access and escalate to the operator.
4. Escalate confirmed cases to the competent authority for the jurisdiction. Follow its instructions
   for evidence preservation and secure transmission. Record the referral and case reference.
   [French reporting channels](https://www.service-public.gouv.fr/particuliers/vosdroits/F31979)
5. Record the outcome before closing the report. Respond to the reporter without disclosing
   another person’s data or investigation details.
