package br.com.cavalgadasparana.site;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BlocoNumeroRepository extends JpaRepository<BlocoNumero, Long> {

	List<BlocoNumero> findAllByOrderByOrdemAsc();
}
