import type { NextPage } from "next";
import Head from "next/head";
import { HomeView } from "../views";

const Home: NextPage = () => {
  return (
    <div>
      <Head>
        <title>Syndicate Inc. - Crime Empire Idle Game</title>
        <meta
          name="description"
          content="Build a criminal empire from the ground up in this dark, noir-themed idle game."
        />
        <meta property="og:title" content="Syndicate Inc. - Crime Empire Idle Game" />
        <meta property="og:description" content="Buy ventures, hire staff, unlock upgrades, and manage the heat from law enforcement as you build your empire." />
      </Head>
      <HomeView />
    </div>
  );
};

export default Home;
