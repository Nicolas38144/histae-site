import { auditExport, printReport } from "./seo-export.mjs";
import { buildSecurityHeaders } from "./security-headers.mjs";

const result = await auditExport();
if (printReport(result)) process.exitCode = 1;
else await buildSecurityHeaders("out");
