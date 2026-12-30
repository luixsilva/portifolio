import { contacts } from "@/data/portfolio";

/** Fim da Grand Line. Só existe no mapa: não traz informação que falte no currículo em texto. */
export default function TreasureDetails() {
  return (
    <article className="grid content-start gap-5">
      <h3 className="text-[28px]">Você achou o tesouro</h3>
      <p>Aqui termina a Grand Line. Obrigado por navegar até o fim do mapa.</p>
      <blockquote className="border-l-[3px] border-action pl-4">
        <p className="text-xl leading-snug">
          Porque onde estiver o vosso tesouro, aí estará também o vosso coração.
        </p>
        <footer className="mt-1 text-soft">Mateus 6:21</footer>
      </blockquote>
      <p>Se for me escrever, conte que chegou até aqui.</p>
      <p>
        <a
          href={`mailto:${contacts.email}?subject=${encodeURIComponent("Achei o tesouro")}`}
          className="link inline-flex min-h-11 items-center text-xl font-semibold"
        >
          Contar que achei
        </a>
      </p>
    </article>
  );
}
