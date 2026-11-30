import { PortableText } from '@portabletext/react';
import { urlFor } from '@/sanity/lib/client';

// Corpo do artigo. Fica em .tsx porque o @portabletext/react é React: o que cada
// bloco devolve precisa ser JSX. Texto com tags (template string) sai escapado e
// aparece na página como código.
const components = {
    types: {
        image: ({ value }: any) => {
            if (!value?.asset) return null;
            const caption = value.caption && <figcaption className="bp-caption">{value.caption}</figcaption>;
            // Figura SVG: o build já buscou e limpou o arquivo (src/lib/blog-figures.ts).
            // Dentro do HTML, o texto da figura usa Roboto e Inter do site. Em <img> não usa.
            if (typeof value.svgInline === 'string') {
                return (
                    <figure className="bp-figure is-svg">
                        <div className="bp-figure-scroll" dangerouslySetInnerHTML={{ __html: value.svgInline }} />
                        {caption}
                    </figure>
                );
            }
            return (
                <figure className="bp-figure">
                    <img src={urlFor(value).width(900).url()} alt={value.alt || ''} className="bp-img" loading="lazy" />
                    {caption}
                </figure>
            );
        },
    },
};

export default function ArticleBody({ value }: { value: any }) {
    return <PortableText value={value} components={components} />;
}
