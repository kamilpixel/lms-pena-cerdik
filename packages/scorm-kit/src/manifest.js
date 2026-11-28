// @ts-check
/**
 * Generates a SCORM 1.2 imsmanifest.xml for a single-SCO course.
 * Plain JS (no build step) so Node scripts can import it directly.
 *
 * @param {{
 *   identifier: string,
 *   title: string,
 *   organization: string,
 *   version: string,
 *   launch: string,
 *   masteryScore?: number,
 *   files: string[],
 * }} opts
 * @returns {string}
 */
export function createManifest(opts) {
  const esc = (/** @type {string} */ s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const files = opts.files.map((f) => `      <file href="${esc(f)}"/>`).join('\n')
  const mastery =
    typeof opts.masteryScore === 'number'
      ? `\n        <adlcp:masteryscore>${opts.masteryScore}</adlcp:masteryscore>`
      : ''

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${esc(opts.identifier)}" version="${esc(opts.version)}"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd
                      http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd
                      http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>${esc(opts.organization)}</title>
      <item identifier="ITEM-1" identifierref="RES-1" isvisible="true">
        <title>${esc(opts.title)}</title>${mastery}
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="${esc(opts.launch)}">
${files}
    </resource>
  </resources>
</manifest>
`
}
