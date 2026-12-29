package br.com.cavalgadasparana.adm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LogAlteracaoRepository extends JpaRepository<LogAlteracao, Long> {

	List<LogAlteracao> findTop200ByOrderByCriadoEmDesc();
}
