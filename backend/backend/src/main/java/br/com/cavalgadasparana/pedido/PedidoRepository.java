package br.com.cavalgadasparana.pedido;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

	List<Pedido> findAllByOrderByCriadoEmDesc();

	boolean existsByEventoId(Long eventoId);

	boolean existsByCodigo(String codigo);

	java.util.Optional<Pedido> findByCodigo(String codigo);

	// Ingressos já pedidos (pedido cancelado libera a vaga).
	@Query("select coalesce(sum(p.ingressos), 0) from Pedido p where p.eventoId = :eventoId and p.status <> br.com.cavalgadasparana.pedido.Pedido.Status.CANCELADO")
	long ingressosVendidos(Long eventoId);

	// Linhas [adicionalId, quantidade total pedida] do evento.
	@Query("select i.adicionalId, sum(i.quantidade) from PedidoItem i where i.pedido.eventoId = :eventoId and i.adicionalId is not null and i.pedido.status <> br.com.cavalgadasparana.pedido.Pedido.Status.CANCELADO group by i.adicionalId")
	List<Object[]> adicionaisVendidos(Long eventoId);
}
