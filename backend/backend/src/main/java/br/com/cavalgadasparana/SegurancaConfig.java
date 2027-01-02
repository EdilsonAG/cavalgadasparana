package br.com.cavalgadasparana;

import java.util.List;
import java.util.Map;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SegurancaConfig {

	@Bean
	SecurityFilterChain filtro(HttpSecurity http) throws Exception {
		return http
				// sem cookie de sessão: o token vai no cabeçalho, então não precisa de CSRF
				.csrf(csrf -> csrf.disable())
				.sessionManagement(sessao -> sessao.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(regras -> regras
						// O atendente só consulta pedidos e muda o status. A ordem importa: a primeira regra que casa vale.
						.requestMatchers(HttpMethod.GET, "/api/admin/eu", "/api/admin/pedidos").hasAnyRole("admin", "atendente")
						.requestMatchers(HttpMethod.PUT, "/api/admin/pedidos/*/status").hasAnyRole("admin", "atendente")
						.requestMatchers("/api/admin/**").hasRole("admin")
						.anyRequest().permitAll())
				.oauth2ResourceServer(oauth -> oauth.jwt(jwt -> jwt.jwtAuthenticationConverter(conversorDeRoles())))
				.build();
	}

	// O Keycloak manda as roles em "realm_access.roles"; o Spring espera "ROLE_nome".
	private JwtAuthenticationConverter conversorDeRoles() {
		JwtAuthenticationConverter conversor = new JwtAuthenticationConverter();
		conversor.setJwtGrantedAuthoritiesConverter(token -> {
			Map<String, Object> acesso = token.getClaimAsMap("realm_access");
			if (acesso == null || !(acesso.get("roles") instanceof List<?> roles)) {
				return List.of();
			}
			return roles.stream()
					.<GrantedAuthority>map(role -> new SimpleGrantedAuthority("ROLE_" + role))
					.toList();
		});
		return conversor;
	}
}
