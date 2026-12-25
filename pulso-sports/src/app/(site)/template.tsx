/** Refeito a cada troca de página: o conteúdo surge e o filete amarelo cruza a tela. */
export default function Transicao({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span aria-hidden className="filete-de-pagina" />
      <div className="pagina">{children}</div>
    </>
  );
}
