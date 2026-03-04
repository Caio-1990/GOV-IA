# Criação e ativação de usuários via Admin

A trigger handle_new_user (sql/perfis-auth-setup.sql) já lê os campos full_name, role e senha_temporaria vindo de user_metadata para montar o perfil em gov_ai.perfis. Por isso o backend deve enviar essas chaves ao criar o usuário:

const supabaseAdmin = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: 'usuario@policiapenal.go.gov.br',
    password: '12345678',
    email_confirm: true,
    user_metadata: {
        full_name: 'Nome Completo do Servidor',
        role: 'usuario',
        senha_temporaria: true,
    },
});

O campo role pode ser `usuario` ou `admin` e a senha_temporaria true garante que o usuário será redirecionado para a tela de alteração de senha no primeiro login. Nunca exponha a service role key no cliente.