export type HttpRequest = Request;

export class HttpResponse{
	private readonly resolve : (value: (Response | PromiseLike<Response>)) => void;
	private readonly encoder = new TextEncoder();
	private response? : Response;
	private bodyWriter? : ReadableStreamDefaultController;

	constructor(resolve : (value: (Response | PromiseLike<Response>)) => void) {
		this.resolve = resolve;
	}

	writeHead(statusCode : number, statusMessage?: string, headers? : HeadersInit) : HttpResponse
	writeHead(statusCode : number, headers? : HeadersInit) : HttpResponse;
	writeHead(statusCode : number, arg2?: string | HeadersInit | undefined, arg3? : HeadersInit | undefined) : HttpResponse{
		if(this.bodyWriter) throw Error('response already started');
		const caught = this;
		const statusMessage = typeof arg2 === 'string' ? arg2 : undefined;
		const headers = typeof arg2 === 'object' ? arg2 : arg3 != undefined ? arg3 : undefined;
		this.response = new Response(new ReadableStream({
			start(controller){
				caught.bodyWriter = controller;
			},
		}), {
			status : statusCode,
			statusText : statusMessage,
			headers : headers
		});
		this.resolve(this.response);
		return this;
	}

	write(chunk: any, cb?: (error: Error | null | undefined) => void): this{
		if(!this.bodyWriter) this.writeHead(200);
		if(!this.bodyWriter){
			cb?.call(null, new Error('response create failed'))
			return this;
		}
		if(typeof chunk === 'string'){
			this.bodyWriter.enqueue(this.encoder.encode(chunk));
		}else{
			this.bodyWriter.enqueue(chunk)
		}
		return this;
	}
	end(cb?: () => void): this;
	end(chunk?: any, cb?: () => void): this
	end(arg1?: any, arg2?: () => void): this{
		if(!this.bodyWriter) this.writeHead(200);
		const emitError = ()=>{
			if(typeof arg1 === 'function'){
				arg1();
				return;
			}
			if(typeof arg2 === 'function'){
				arg2();
			}
		}
		if(!this.bodyWriter){
			emitError();
			return this;
		}
		if(arg1 && typeof arg1 != 'function'){
			this.write(arg1);
		}
		this.bodyWriter.close()
		return this;
	}
}