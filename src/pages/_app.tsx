import { AppProps } from 'next/app';
import Head from 'next/head';
import { FC } from 'react';
require('../styles/globals.css');

const App: FC<AppProps> = ({ Component, pageProps }) => {
  return (
    <>
      <Head>
        <title>Syndicate Inc. - Crime Empire Idle Game</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>
      <div className="flex flex-col min-h-screen bg-black text-white">
        <Component {...pageProps} />
      </div>
    </>
  );
};

export default App;
