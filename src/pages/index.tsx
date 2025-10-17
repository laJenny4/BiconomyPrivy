
import React, { useState, useEffect } from "react";
import {
  createSmartAccountClient,
  PaymasterMode, LightSigner,
} from "@biconomy/account";
import { ethers } from "ethers";
import { usePrivy, useLogin, useWallets } from "@privy-io/react-auth";
import { contractABI } from "@/contract/contractABI";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
//import {UserOperation} from "viem/account-abstraction/types/userOperation";

export default function Home() {
  const [count, setCount] = useState<string | null>(null);
  const [txnHash, setTxnHash] = useState<string | null>(null);
  const [chainSelected, setChainSelected] = useState<number>(0);
  const { logout, ready, authenticated } = usePrivy();
  const { wallets } = useWallets();
  const { login } = useLogin({
    onComplete: ( user ) => {
      console.log("user", user);
      const hasWallet = user.linkedAccounts?.some(account => account.type === "wallet");
      if (!hasWallet) {
        toast.error("No wallet found after login completion");

      }
    },
    onError: error => {
      toast.error(error);
    },
  });

  const chains = [
    {
      chainId: 84532,
      name: "Base Sepolia",
      providerUrl: "https://base-sepolia-rpc.publicnode.com",
      incrementCountContractAdd: "0xE2a31176cC906702670D282692c15F120CDE7164",
      biconomyPaymasterApiKey: "n24jY_19I.5fac9750-9dcc-4cde-b5cf-c0c433e2ee40",
      bundlerUrl: "https://bundler.biconomy.io/api/v3/84532/bundler_QJnkMonSC8RifRiyDnuSqC",
      explorerUrl: "https://sepolia.basescan.org/tx/",
    },
  ];
  useEffect(() => {
    if (ready && !authenticated) {
      setCount(null);
      setTxnHash(null);
      setChainSelected(0);
    }
  }, [ready, authenticated]);

  const getCountId = async () => {
    const toastId = toast("Getting Count", { autoClose: false });
    const contractAddress = chains[chainSelected].incrementCountContractAdd;
    const provider = new ethers.providers.JsonRpcProvider(
        chains[chainSelected].providerUrl
    );
    const contractInstance = new ethers.Contract(
        contractAddress,
        contractABI,
        provider
    );
    const countId = await contractInstance.getCount();
    console.log("COUNTID",countId.toString());
    setCount(countId.toString());
    toast.update(toastId, {
      render: "Successful",
      type: "success",
      autoClose: 5000,
    });
  };

  const incrementCount = async () => {
    try {
      const wallet = wallets.find(w => w.walletClientType === "privy")!;
      console.log("wallet", wallet);
      await wallet.switchChain(84532);
      const provider = await wallet.getEthersProvider();
      const signer = provider.getSigner();
      const smartWallet = await createSmartAccountClient({
        signer: signer as LightSigner,
        bundlerUrl: "https://bundler.biconomy.io/api/v3/84532/bundler_QJnkMonSC8RifRiyDnuSqC",
        biconomyPaymasterApiKey: "n24jY_19I.5fac9750-9dcc-4cde-b5cf-c0c433e2ee40",
        rpcUrl: "https://base-sepolia-rpc.publicnode.com",//providerUrl
        chainId: 84532,
       // paymasterUrl: "https://paymaster.biconomy.io/api/v2/84532/n24jY_19I.5fac9750-9dcc-4cde-b5cf-c0c433e2ee40",

      });
      const address = await smartWallet.getAccountAddress();
      console.log("Smart wallet address:", address);


      console.log("Smart wallet", smartWallet);
      const tx1 = {
        to: "0xE2a31176cC906702670D282692c15F120CDE7164",//el hash del deployado del smart contract
        data: "0xd09de08a", // Tu función increment() codificada
      };
      console.log("tx1", tx1);
      console.log("tx123");
   /*   const userOp = await smartWallet.buildUserOp([tx1], {
        paymasterServiceData: { mode: PaymasterMode.SPONSORED },

      });*/
    /*  userOp = {
        ...userOp,
        //@ts-ignore
        maxFeePerGas: "10000000000",
        //@ts-ignore
        maxPriorityFeePerGas: "1000000000",
        //@ts-ignore
        callGasLimit: "5000000",
        //@ts-ignore
        verificationGasLimit: "5000000",
        //@ts-ignore
        preVerificationGas: "5000000"
      };*/
      // 💡 Agregar manualmente los valores de gas (en wei y tipo string)
     // console.log("userOp", userOp);


      //const userOpResponse = await smartWallet.sendUserOp(userOp);

      const userOpResponse = await smartWallet.sendTransaction(tx1, {
        paymasterServiceData: { mode: PaymasterMode.SPONSORED },
      });
   /*   let partialUserOp : Partial<UserOperation>  = {
        sender: '0xE2a31176cC906702670D282692c15F120CDE7164',
        nonce: '0x08',
        initCode: "0x",
        paymasterAndData: "0x",
        callData: "0x0000189a000000000000000000000000322af0da66d00be980c7aa006377fcaaeee3bdfd000000000000000000000000000000000000000000000000002386f26fc1000000000000000000000000000000000000000000000000000000000000000000600000000000000000000000000000000000000000000000000000000000000000",
        signature: "0x00000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000001c5b32F37F5beA87BDD5374eB2aC54eA8e000000000000000000000000000000000000000000000000000000000000004181d4b4981670cb18f99f0b4a66446df1bf5b204d24cfcb659bf38ba27a4359b5711649ec2423c5e1247245eba2964679b6a1dbb85c992ae40b9b00c6935b02ff1b00000000000000000000000000000000000000000000000000000000000000",
      }*/
   /*   console.log("USEROPRESPONSE",userOpResponse);
      const { transactionHash } = await userOpResponse.waitForTxHash();
      console.log("Transaction Hash", transactionHash);
      if(!userOpResponse) {
        toast.error("No wallet found after login completion");
        return;
      }*/

      const userOpReceipt = await userOpResponse.wait();
      if (userOpReceipt.success) {
        const transactionHash = userOpReceipt.receipt?.transactionHash;
        console.log("UserOp receipt", userOpReceipt);
        console.log("Transaction receipt", userOpReceipt.receipt);
      }

    } catch (error) {
      console.log(error);
      toast.error("Transaction Unsuccessful", { autoClose: 5000 });
    }
  };

  const handleLogout = async () => {
    try {
      if (wallets && wallets.length > 0) {
        wallets[0].disconnect();
      }
      setCount(null);
      setTxnHash(null);
      setChainSelected(0);
      await logout();

      toast.success("Logged out successfully", { autoClose: 3000 });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed", { autoClose: 5000 });
    }
  };

  if (!ready) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center">
          <div className="text-2xl">Loading...</div>
        </main>
    );
  }

  return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-24">
        <div className="text-[4rem] font-bold text-orange-400">
          Biconomy-Privy
        </div>

        {/* MEJOR: Condición simple - si NO está autenticado, mostrar solo login */}
        {!authenticated ? (
            <button
                className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400"
                onClick={login}
            >
              Sign In
            </button>
        ) : (
            /* MEJOR: Si está autenticado, mostrar todas las funcionalidades */
            <>
              <span className="text-white">Network: Base Sepolia</span>

              {/* MEJOR: Grupo de botones de interacción con el contrato */}
              <div className="flex flex-row gap-8">
                <div className="flex flex-col items-center gap-4">
                  <button
                      className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400"
                      onClick={getCountId}
                  >
                    Get Count
                  </button>
                  {count && <span className="text-white text-xl">{count}</span>}
                </div>

                <div className="flex flex-col items-center gap-4">
                  <button
                      className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400"
                      onClick={incrementCount}
                  >
                    Increment
                  </button>
                  {txnHash && (
                      <a
                          target="_blank"
                          href={`${txnHash}`}
                          rel="noreferrer"
                          className="text-orange-400 underline hover:text-orange-300"
                      >
                        View Transaction
                      </a>
                  )}
                </div>
              </div>

              {/* MEJOR: Botón de logout separado al final */}
              <button
                  className="w-[10rem] h-[3rem] bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 mt-8"
                  onClick={handleLogout}
              >
                Logout
              </button>
            </>
        )}
      </main>
  );
}

