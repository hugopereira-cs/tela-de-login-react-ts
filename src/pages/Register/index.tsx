/**
 * @fileoverview Página de registro da aplicação.
 * Fornece formulário para criar nova conta de usuário.
 */

import { Button } from '../../components/Button/Button';
import { CardContainer, Column, RegisterContainer, Spacing, Subtitle, Title } from './styles';
import { useNavigate } from 'react-router-dom';
import { Container } from '../../components/Container/Container';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { Input } from '../../components/Input/Input';
import { RedirectText } from '../../components/RedirectText';
import { useState } from 'react';
import { toast } from 'sonner';
import { registerRequest } from '../../services/api';

/**
 * Schema de validação do formulário de registro usando Zod.
 * Valida nome com mínimo de 3 caracteres, nome de usuário obrigatório, senha com mínimo de 6 caracteres
 * e verifica se as senhas coincidem.
 * @type {z.ZodObject}
 */
const schema = z
  .object({
    name: z.string().min(3, 'O nome deve conter pelo menos 3 caracteres'),
    username: z.string().min(1, 'Nome de usuário é obrigatório'),
    password: z.string().min(6, 'A senha deve conter pelo menos 6 caracteres'),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword']
  });

/**
 * Tipo inferido do schema Zod para props do formulário de registro.
 * @typedef {Object} FormRegisterProps
 * @property {string} name - Nome completo do usuário
 * @property {string} username - Nome de usuário
 * @property {string} password - Senha escolhida
 * @property {string} confirmPassword - Confirmação da senha
 */
type FormRegisterProps = z.infer<typeof schema>;

/**
 * Valores padrão do formulário de registro.
 * @type {FormRegisterProps}
 */
const defaultValues: FormRegisterProps = {
  name: '',
  username: '',
  password: '',
  confirmPassword: ''
};

/**
 * Página de registro.
 * Permite que novos usuários criem uma conta fornecendo nome, nome de usuário e senha.
 * Utiliza a API DummyJSON (/users/add) para simular a criação de usuário.
 * Redireciona para /login após registro bem-sucedido.
 * @component
 * @returns {JSX.Element} Formulário de registro
 * @example
 * <Route path="/register" element={<Register />} />
 */
export const Register = () => {
  /**
   * Estado de carregamento durante a submissão do formulário.
   * @type {[boolean, Function]}
   */
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  /**
   * Hook do react-hook-form para gerenciamento do formulário.
   * Integrado com Zod para validação em tempo real.
   */
  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<FormRegisterProps>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onChange'
  });

  /**
   * Função chamada ao submeter o formulário.
   * Separa o nome completo em `firstName` e `lastName`, chama `registerRequest` (`POST /users/add`,
   * cadastro simulado na API DummyJSON), exibe notificação de sucesso ou erro e navega para `/login`.
   * @async
   * @param {FormRegisterProps} formData - Dados validados do formulário
   */
  const onSubmit = async (formData: FormRegisterProps) => {
    try {
      setIsLoading(true); // Começa a carregar
      const [firstName, ...restName] = formData.name.trim().split(/\s+/);
      const lastName = restName.join(' ');

      await registerRequest({
        firstName,
        lastName,
        username: formData.username,
        password: formData.password
      });

      toast.success(
        'Cadastro simulado com sucesso! Para testar o login no DummyJSON, use um usuário de teste (ex.: emilys / emilyspass).'
      );
      navigate('/login');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao cadastrar usuário');
    } finally {
      // Evita que o botão fique em "Carregando..." para sempre
      setIsLoading(false); // Para de carregar, dando certo ou errado
    }
  };

  return (
    <Container>
      <RegisterContainer>
        <CardContainer>
          <Title>Crie uma conta grátis</Title>
          <Subtitle>Registre-se para continuar</Subtitle>
        </CardContainer>
        <form onSubmit={handleSubmit(onSubmit)} style={{ width: '100%' }}>
          <Column>
            <Input
              name="name"
              placeholder="Nome"
              control={control}
              errorMessage={errors?.name?.message}
            />
            <Spacing />
            <Input
              name="username"
              placeholder="Username"
              control={control}
              errorMessage={errors?.username?.message}
            />
            <Spacing />
            <Input
              name="password"
              type="password"
              placeholder="Senha"
              control={control}
              errorMessage={errors?.password?.message}
            />
            <Spacing />
            <Input
              name="confirmPassword"
              type="password"
              placeholder="Confirmar senha"
              control={control}
              errorMessage={errors?.confirmPassword?.message}
            />
            <Spacing />
            <Button title="Cadastrar" isLoading={isLoading} disabled={!isValid} type="submit" />
            <RedirectText text="Já tem conta?" linkText="Faça login" linkTo="/login" />
            <Spacing />
          </Column>
        </form>
      </RegisterContainer>
    </Container>
  );
};
