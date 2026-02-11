import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword
} from "firebase/auth";
import { auth, otherDb } from '../firebase';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Funções auxiliares de data
const isDateExpired = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  return date < now;
};

const getDaysRemaining = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(date - now);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const formatDateDisplay = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};

// Função para obter UID por email (simulada ou real)
function getUidByEmail(email) {
  return new Promise((resolve, reject) => {
    // Substitua pela sua implementação real se necessário
    const requestOptions = {
      method: "POST",
      redirect: "follow",
    };

    fetch(`https://us-central1-seguranca-patrimonial-385514.cloudfunctions.net/obterUidPorEmail?email=${email}`, requestOptions)
      .then((response) => response.text())
      .then((result) => {
        resolve(JSON.parse(result));
      })
      .catch((error) => {
        console.error('Erro ao obter UID por email:', error);
        reject(error);
      });
  });
}


export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(otherDb, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
          const loadedUserData = userDocSnap.data();
          setUserData(loadedUserData);
          storageUser(loadedUserData)
        } else {
          setUserData(null);
          sessionStorage.removeItem('userData');
        }
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        setUserData(null);
        sessionStorage.removeItem('userData');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  function storageUser(data) {
    sessionStorage.setItem('userData', JSON.stringify(data));
  }

  async function signIn(email, password) {
    setLoadingAuth(true);

    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        const docRef = doc(otherDb, 'users', uid);
        const userProfile = await getDoc(docRef);

        if (!userProfile.exists()) {
            setLoadingAuth(false);
            toast.error('Usuário não encontrado no sistema.');
            await firebaseSignOut(auth);
            return;
        }

        const userData = userProfile.data();

        if (userData.status === false) {
            setLoadingAuth(false);
            await firebaseSignOut(auth);
            toast.info('Solicite a permissão de acesso a um administrador.');
            return;
        }

        if (userData.vencimento && isDateExpired(userData.vencimento)) {
            setLoadingAuth(false);
            await firebaseSignOut(auth);
            const expiredDate = formatDateDisplay(userData.vencimento);
            toast.error(`Sua conta venceu em ${expiredDate}. Entre em contato com o administrador.`);
            return;
        }

        if (userData.vencimento) {
            const daysRemaining = getDaysRemaining(userData.vencimento);
            if (daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0) {
                const expiredDate = formatDateDisplay(userData.vencimento);
                toast.warn(`Sua conta vence em ${daysRemaining} ${daysRemaining === 1 ? 'dia' : 'dias'} (${expiredDate})`);
            }
        }

        let data = {
            uid: uid,
            nome: userData.nome,
            uf: userData.uf,
            edicao: userData.edicao,
            email: userCredential.user.email,
            nivel: userData.nivel,
            empresa: userData.empresa,
            lastSign: userCredential.user.metadata.lastSignInTime,
            creationTime: userCredential.user.metadata.creationTime,
            lastPassword: userData.lastPassword,
            sistema: userData.sistema ? userData.sistema : '',
            uf_regional: userData.uf_regional ? userData.uf_regional : [],
            vencimento: userData.vencimento ? userData.vencimento : '',
            vencimentoDisplay: userData.vencimento ? formatDateDisplay(userData.vencimento) : '',
            diasRestantes: userData.vencimento ? getDaysRemaining(userData.vencimento) : '',
            isExpired: userData.vencimento ? isDateExpired(userData.vencimento) : false,
        };

        setUserData(data);
        storageUser(data);
        setLoadingAuth(false);
        toast.success('Bem vindo de volta!');

    } catch (error) {
        setLoadingAuth(false);
        switch (error.code) {
            case "auth/email-already-in-use":
                toast.error("E-mail já utilizado. Vá para a página de login.");
                break;
            case "auth/wrong-password":
                toast.error("E-mail / Senha incorretos !");
                break;
            case "auth/user-not-found":
                toast.error("E-mail inserido não cadastrado !");
                break;
            case "auth/invalid-email":
                toast.error("E-mail invalido !");
                break;
            case "auth/user-disabled":
                toast.error("Usuario desabilitado !");
                break;
            default:
                toast.error("Ocorreu um erro ao fazer login.");
                break;
        }
    }
}

  async function signUp(email, password, nome, empresa, nivel, uf, sistema) {
    setLoadingAuth(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      const docRef = doc(otherDb, 'users', uid);

      await setDoc(docRef, {
        nome: nome,
        nivel: nivel,
        empresa: empresa,
        email: email,
        uf: uf,
        created: new Date(),
        created_uid: currentUser?.uid, // UID do usuário que está criando
        sistema: sistema,
        status: false,
        vencimento: null,
      });

      toast.success('Usuário cadastrado com sucesso!');

    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        toast.warn('Este e-mail já está cadastrado. Tentando atualizar dados...');
        try {
          const result = await getUidByEmail(email);
          if (result.uid) {
            const docRef = doc(otherDb, 'users', result.uid);
            await setDoc(docRef, {
                nome: nome,
                nivel: nivel,
                empresa: empresa,
                email: email,
                uf: uf,
                created: new Date(), // Pode ser útil atualizar um campo 'updatedAt' aqui
                created_uid: currentUser?.uid,
                status: false,
                vencimento: null,
            }, { merge: true }); // Usar merge para não sobrescrever o documento inteiro
            toast.success('Dados do usuário atualizados com sucesso!');
          }
        } catch (updateError) {
          toast.error('Erro ao atualizar os dados do usuário.');
        }
      } else {
        toast.error('Erro ao cadastrar usuário: ' + error.message);
      }
    } finally {
      setLoadingAuth(false);
    }
  }

  async function signOut() {
    await firebaseSignOut(auth);
    sessionStorage.removeItem('userData');
    setUserData(null);
  }

  const value = {
    currentUser,
    userData,
    loading,
    loadingAuth,
    signIn,
    signOut,
    signUp
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
