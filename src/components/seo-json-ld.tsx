export type JsonLdValue = Record<string, unknown>

function escapeJsonForHtml(value: string): string {
  return value
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function SeoJsonLd({ data }: { data: JsonLdValue | JsonLdValue[] }) {
  const items = Array.isArray(data) ? data : [data]

  return (
    <>
      {items.map((item) => {
        const json = escapeJsonForHtml(JSON.stringify(item))
        return (
          /* biome-ignore-start lint/security/noDangerouslySetInnerHtml: JSON-LD 已转义，无法闭合标签 */
          <script
            key={json}
            type="application/ld+json"
            // pi-lens-ignore: dangerously-set-inner-html -- 静态结构化数据，已转义 < > &
            dangerouslySetInnerHTML={{ __html: json }}
          />
          /* biome-ignore-end lint/security/noDangerouslySetInnerHtml: JSON-LD 结束 */
        )
      })}
    </>
  )
}
