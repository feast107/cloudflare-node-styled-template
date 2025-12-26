import { HttpRequest, HttpResponse } from './types';

export default {
	async fetch(req : HttpRequest, env : Env, res : HttpResponse) {
		res.writeHead(200);
		// Create a stub to open a communication channel with the Durable Object
		// instance named "foo".
		//
		// Requests from all Workers to the Durable Object instance named "foo"
		// will go to a single remote Durable Object instance.
		const stub = env.MY_DURABLE_OBJECT.getByName("foo");

		// Call the `sayHello()` RPC method on the stub to invoke the method on
		// the remote Durable Object instance.
		const greeting = await stub.sayHello("world");
		res.write(greeting);
		await new Promise(resolve => setTimeout(resolve, 1000))
		res.end()
		console.log('complete')
	}
}